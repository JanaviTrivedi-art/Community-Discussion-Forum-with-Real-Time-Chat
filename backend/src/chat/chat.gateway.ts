import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

interface SocketUser {
  userId: number;
  name: string;
  email: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Map<roomName, Map<socketId, SocketUser | { name: string }>>
  private readonly roomMembers = new Map<string, Map<string, { userId?: number; name: string }>>();

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
  ) {}

  handleConnection(client: Socket) {
    const token =
      (client.handshake.auth?.token as string | undefined) ||
      this.extractBearerToken(client.handshake.headers.authorization);

    if (!token) {
      return;
    }

    try {
      const payload = this.jwtService.verify<{ sub: number; name: string; email: string }>(token);
      client.data.user = {
        userId: payload.sub,
        name: payload.name,
        email: payload.email,
      } satisfies SocketUser;
    } catch {
      // Invalid or expired token; client remains read-only guest
    }
  }

  handleDisconnect(client: Socket) {
    for (const [room, members] of this.roomMembers.entries()) {
      if (members.delete(client.id)) {
        this.emitRoomPresence(room);
      }
    }
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room: string },
  ) {
    const room = this.normalizeRoom(payload?.room);

    // Leave previous chat rooms and update their presence lists
    for (const existingRoom of client.rooms) {
      if (existingRoom !== client.id) {
        await client.leave(existingRoom);
        const members = this.roomMembers.get(existingRoom);
        if (members?.delete(client.id)) {
          this.emitRoomPresence(existingRoom);
        }
      }
    }

    await client.join(room);

    const user = client.data.user as SocketUser | undefined;
    if (!this.roomMembers.has(room)) {
      this.roomMembers.set(room, new Map());
    }
    this.roomMembers.get(room)!.set(client.id, {
      userId: user?.userId,
      name: user?.name || 'Guest',
    });

    const history = await this.chatService.getRecentMessages(room);
    client.emit('roomHistory', { room, messages: history });
    this.emitRoomPresence(room);
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room: string; isTyping: boolean },
  ) {
    const user = client.data.user as SocketUser | undefined;
    if (!user) return;

    const room = this.normalizeRoom(payload?.room);
    client.to(room).emit('userTyping', {
      room,
      userId: user.userId,
      userName: user.name,
      isTyping: Boolean(payload?.isTyping),
    });
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room: string; content: string },
  ) {
    const user = client.data.user as SocketUser | undefined;
    if (!user) {
      client.emit('chatError', { message: 'Please sign in to send chat messages.' });
      return;
    }

    const content = payload?.content?.trim();
    if (!content) {
      return;
    }

    const room = this.normalizeRoom(payload?.room);
    const saved = await this.chatService.saveMessage(room, user.userId, content);

    // Clear typing indicator for sender when message is sent
    client.to(room).emit('userTyping', {
      room,
      userId: user.userId,
      userName: user.name,
      isTyping: false,
    });

    this.server.to(room).emit('newMessage', saved);
  }

  private emitRoomPresence(room: string) {
    const members = this.roomMembers.get(room);
    const activeList = members ? Array.from(members.values()) : [];
    const signedInNames = Array.from(
      new Set(activeList.filter((m) => m.userId).map((m) => m.name)),
    );

    this.server.to(room).emit('roomPresence', {
      room,
      onlineCount: activeList.length,
      users: signedInNames,
    });
  }

  private normalizeRoom(room?: string) {
    const cleaned = (room || 'general').trim().toLowerCase();
    return cleaned || 'general';
  }

  private extractBearerToken(header?: string) {
    if (!header || !header.startsWith('Bearer ')) {
      return undefined;
    }
    return header.slice(7);
  }
}