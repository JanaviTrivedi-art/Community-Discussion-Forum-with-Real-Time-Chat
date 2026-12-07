import ChatBox from '@/components/ChatBox';

export default function ChatPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#1C1917]">Real-Time Community Chat</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Switch channels and chat live with other community members.
        </p>
      </div>

      <ChatBox />
    </div>
  );
}