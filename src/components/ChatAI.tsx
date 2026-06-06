import React, { useState, useRef, useEffect } from "react";
import { Button, Input, Card, Tooltip, message, Badge, Popconfirm } from "antd";
import {
  RobotOutlined,
  SendOutlined,
  CloseOutlined,
  MinusOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  useChatAiMutation,
  useClearAiHistoryMutation,
  useGetAiHistoryQuery,
} from "../store/api/aiApi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  role: "user" | "ai";
  content: string;
}

const INITIAL_AI_MESSAGE: Message = {
  role: "ai",
  content:
    "Xin chào! Tôi là trợ lý ảo Apollo. Tôi có thể giúp gì cho bạn hôm nay? Bạn có thể hỏi về lịch học, thông tin khóa học hoặc các chính sách của trung tâm.",
};

const ChatAI: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([INITIAL_AI_MESSAGE]);
  const [chatAi, { isLoading }] = useChatAiMutation();
  const { data: historyData } = useGetAiHistoryQuery();
  const [clearAiHistory, { isLoading: isClearingHistory }] =
    useClearAiHistoryMutation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasLoadedHistoryRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (hasLoadedHistoryRef.current || !historyData) return;

    const storedMessages =
      historyData?.data?.messages?.map((item: any) => ({
        role: item.role === "user" ? "user" : "ai",
        content: String(item.content || ""),
      })) || [];

    setMessages(
      storedMessages.length > 0
        ? [INITIAL_AI_MESSAGE, ...storedMessages]
        : [INITIAL_AI_MESSAGE],
    );
    hasLoadedHistoryRef.current = true;
  }, [historyData]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInputValue("");

    try {
      const result = await chatAi({ message: userMessage }).unwrap();
      // Safely extract response string based on observed error "object with keys {reply}"
      const aiResponse =
        typeof result === "string"
          ? result
          : result.data?.reply ||
            result.reply ||
            result.data ||
            JSON.stringify(result);

      setMessages((prev) => [
        ...prev,
        { role: "ai", content: String(aiResponse) },
      ]);
    } catch (error: any) {
      message.error(
        error?.data?.error?.message ||
          error?.data?.message ||
          "Không thể kết nối với AI. Vui lòng thử lại sau.",
      );
      console.error(error);
    }
  };

  const handleClearHistory = async () => {
    try {
      await clearAiHistory().unwrap();
      setMessages([INITIAL_AI_MESSAGE]);
      hasLoadedHistoryRef.current = true;
      message.success("Đã xóa lịch sử chat AI");
    } catch (error: any) {
      message.error(
        error?.data?.error?.message ||
          error?.data?.message ||
          "Không thể xóa lịch sử chat AI.",
      );
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1000] font-inter">
      {/* Chat Window */}
      {isOpen && (
        <Card
          className="w-[350px] sm:w-[400px] h-[550px] mb-4 shadow-2xl flex flex-col overflow-hidden !rounded-2xl border-primary/20 animate-in slide-in-from-bottom-5 duration-300"
          styles={{
            body: {
              padding: 0,
              height: "100%",
              display: "flex",
              flexDirection: "column",
            },
          }}
        >
          {/* Header */}
          <div className="bg-[#002855] p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#ff8928] rounded-full flex items-center justify-center">
                <RobotOutlined className="text-xl" />
              </div>
              <div>
                <div className="font-bold font-lexend leading-none">
                  Apollo AI Assistant
                </div>
                <div className="text-[10px] text-blue-200 mt-1">
                  Đang trực tuyến
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Popconfirm
                title="Xóa lịch sử chat AI?"
                description="Thao tác này sẽ xóa lịch sử chat đã lưu của tài khoản hiện tại."
                okText="Xóa"
                cancelText="Hủy"
                okButtonProps={{ danger: true, loading: isClearingHistory }}
                onConfirm={handleClearHistory}
              >
                <Button
                  type="text"
                  size="small"
                  icon={<DeleteOutlined className="text-white" />}
                  disabled={messages.length <= 1 || isClearingHistory}
                />
              </Popconfirm>
              <Button
                type="text"
                size="small"
                icon={<MinusOutlined className="text-white" />}
                onClick={() => setIsOpen(false)}
              />
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#f8f9ff] space-y-6">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                } animate-in fade-in slide-in-from-bottom-2 duration-300`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl ${
                    item.role === "user"
                      ? "bg-[#ff8928] text-white rounded-tr-none shadow-md shadow-orange-200"
                      : "bg-white text-[#002855] shadow-sm border border-slate-100 rounded-tl-none"
                  }`}
                >
                  <div className="text-sm leading-relaxed prose prose-slate max-w-none">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        strong: ({ node, ...props }) => (
                          <span
                            className="font-bold text-[#002855] bg-orange-50 px-1 rounded-sm border-b-2 border-[#ff8928]/30"
                            {...props}
                          />
                        ),
                        p: ({ node, ...props }) => (
                          <p className="mb-2 last:mb-0" {...props} />
                        ),
                      }}
                    >
                      {item.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100">
                  <div className="flex gap-1 items-center h-4">
                    <div className="w-1.5 h-1.5 bg-[#ff8928] rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-[#ff8928] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#ff8928] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
            <Input
              placeholder="Nhập câu hỏi của bạn..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={handleSend}
              disabled={isLoading}
              className="!rounded-xl !bg-slate-50 !border-slate-200 focus:!border-[#ff8928]"
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSend}
              loading={isLoading}
              className="!rounded-xl !bg-[#ff8928] border-none shadow-lg shadow-orange-100"
            />
          </div>
        </Card>
      )}

      {/* Toggle Button */}
      <Tooltip title={isOpen ? "Đóng chat" : "Hỏi trợ lý AI"} placement="left">
        <Badge dot={!isOpen} color="#ff8928" offset={[-2, 2]}>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 transform active:scale-95 ${
              isOpen
                ? "bg-white text-[#002855] rotate-90"
                : "bg-[#002855] text-white hover:bg-[#003a7a] hover:-translate-y-1"
            }`}
          >
            {isOpen ? (
              <CloseOutlined className="text-xl" />
            ) : (
              <div className="relative">
                <RobotOutlined className="text-2xl" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full border border-[#002855]"></div>
              </div>
            )}
          </button>
        </Badge>
      </Tooltip>
    </div>
  );
};

export default ChatAI;
