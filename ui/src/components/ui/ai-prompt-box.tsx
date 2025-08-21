import React from "react";
import { createPortal } from "react-dom";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ArrowUp, Square, StopCircle, Mic, Database, Zap, Monitor, Smartphone, Loader2, AlertCircle, X, Sparkles, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Utility function for className merging
const cn = (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" ");

// Embedded CSS for minimal custom styles
const styles = `
  *:focus-visible {
    outline-offset: 0 !important;
    --ring-offset: 0 !important;
  }
  textarea::-webkit-scrollbar {
    width: 6px;
  }
  textarea::-webkit-scrollbar-track {
    background: transparent;
  }
  textarea::-webkit-scrollbar-thumb {
    background-color: #444444;
    border-radius: 3px;
  }
  textarea::-webkit-scrollbar-thumb:hover {
    background-color: #555555;
  }
  .markdown-content {
    color: #e5e7eb;
  }
  .markdown-content p {
    margin-bottom: 12px;
    line-height: 1.6;
  }
  .markdown-content ul, .markdown-content ol {
    margin: 12px 0;
    padding-left: 0;
  }
  .markdown-content li {
    position: relative;
    list-style: none;
  }
  .markdown-content li:before {
    content: '•';
    color: #9CA3AF;
    position: absolute;
    left: -16px;
    top: 0;
  }
  .markdown-content pre {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  }
`;

// Inject styles into document
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

// Textarea Component
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex w-full rounded-md border-none bg-transparent px-3 py-2.5 text-base text-gray-100 placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 min-h-[44px] resize-none scrollbar-thin scrollbar-thumb-[#444444] scrollbar-track-transparent hover:scrollbar-thumb-[#555555]",
      className
    )}
    ref={ref}
    rows={4}
    {...props}
  />
));
Textarea.displayName = "Textarea";

// Tooltip Components
const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border border-[#333333] bg-[#1F2023] px-3 py-1.5 text-sm text-white shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    )}
    {...props}
  />
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const variantClasses = {
      default: "bg-white hover:bg-white/80 text-black",
      outline: "border border-[#444444] bg-transparent hover:bg-[#3A3A40]",
      ghost: "bg-transparent hover:bg-[#3A3A40]",
    };
    const sizeClasses = {
      default: "h-10 px-4 py-2",
      sm: "h-8 px-3 text-sm",
      lg: "h-12 px-6",
      icon: "h-8 w-8 rounded-full aspect-[1/1]",
    };
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

// VoiceRecorder Component
interface VoiceRecorderProps {
  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: (duration: number) => void;
  visualizerBars?: number;
}
const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  isRecording,
  onStartRecording,
  onStopRecording,
  visualizerBars = 32,
}) => {
  const [time, setTime] = React.useState(0);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    if (isRecording) {
      onStartRecording();
      timerRef.current = setInterval(() => setTime((t) => t + 1), 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      onStopRecording(time);
      setTime(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, time, onStartRecording, onStopRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center w-full transition-all duration-300 py-3",
        isRecording ? "opacity-100" : "opacity-0 h-0"
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
        <span className="font-mono text-sm text-white/80">{formatTime(time)}</span>
      </div>
      <div className="w-full h-10 flex items-center justify-center gap-0.5 px-4">
        {[...Array(visualizerBars)].map((_, i) => (
          <div
            key={i}
            className="w-0.5 rounded-full bg-white/50 animate-pulse"
            style={{
              height: `${Math.max(15, Math.random() * 100)}%`,
              animationDelay: `${i * 0.05}s`,
              animationDuration: `${0.5 + Math.random() * 0.5}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// PromptInput Context and Components
interface PromptInputContextType {
  isLoading: boolean;
  value: string;
  setValue: (value: string) => void;
  maxHeight: number | string;
  onSubmit?: () => void;
  disabled?: boolean;
}
const PromptInputContext = React.createContext<PromptInputContextType>({
  isLoading: false,
  value: "",
  setValue: () => {},
  maxHeight: 240,
  onSubmit: undefined,
  disabled: false,
});
function usePromptInput() {
  const context = React.useContext(PromptInputContext);
  if (!context) throw new Error("usePromptInput must be used within a PromptInput");
  return context;
}

interface PromptInputProps {
  isLoading?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  maxHeight?: number | string;
  onSubmit?: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent) => void;
}
const PromptInput = React.forwardRef<HTMLDivElement, PromptInputProps>(
  (
    {
      className,
      isLoading = false,
      maxHeight = 240,
      value,
      onValueChange,
      onSubmit,
      children,
      disabled = false,
      onDragOver,
      onDragLeave,
      onDrop,
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(value || "");
    const handleChange = (newValue: string) => {
      setInternalValue(newValue);
      onValueChange?.(newValue);
    };
    return (
      <TooltipProvider>
        <PromptInputContext.Provider
          value={{
            isLoading,
            value: value ?? internalValue,
            setValue: onValueChange ?? handleChange,
            maxHeight,
            onSubmit,
            disabled,
          }}
        >
          <div
            ref={ref}
            className={cn(
              "rounded-3xl border border-[#444444] bg-[#1F2023] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.24)] transition-all duration-300",
              className
            )}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            {children}
          </div>
        </PromptInputContext.Provider>
      </TooltipProvider>
    );
  }
);
PromptInput.displayName = "PromptInput";

interface PromptInputTextareaProps {
  disableAutosize?: boolean;
  placeholder?: string;
}
const PromptInputTextarea: React.FC<PromptInputTextareaProps & React.ComponentProps<typeof Textarea>> = ({
  className,
  onKeyDown,
  disableAutosize = false,
  placeholder,
  ...props
}) => {
  const { value, setValue, maxHeight, onSubmit, disabled } = usePromptInput();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (disableAutosize || !textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height =
      typeof maxHeight === "number"
        ? `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`
        : `min(${textareaRef.current.scrollHeight}px, ${maxHeight})`;
  }, [value, maxHeight, disableAutosize]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit?.();
    }
    onKeyDown?.(e);
  };

  return (
    <Textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      className={cn("text-base", className)}
      disabled={disabled}
      placeholder={placeholder}
      {...props}
    />
  );
};

interface PromptInputActionsProps extends React.HTMLAttributes<HTMLDivElement> {}
const PromptInputActions: React.FC<PromptInputActionsProps> = ({ children, className, ...props }) => (
  <div className={cn("flex items-center gap-2", className)} {...props}>
    {children}
  </div>
);

interface PromptInputActionProps extends React.ComponentProps<typeof Tooltip> {
  tooltip: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}
const PromptInputAction: React.FC<PromptInputActionProps> = ({
  tooltip,
  children,
  className,
  side = "top",
  ...props
}) => {
  const { disabled } = usePromptInput();
  return (
    <Tooltip {...props}>
      <TooltipTrigger asChild disabled={disabled}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side} className={className}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
};

// Custom Divider Component
const CustomDivider: React.FC = () => (
  <div className="relative h-6 w-[1.5px] mx-1">
    <div
      className="absolute inset-0 bg-gradient-to-t from-transparent via-[#9b87f5]/70 to-transparent rounded-full"
      style={{
        clipPath: "polygon(0% 0%, 100% 0%, 100% 40%, 140% 50%, 100% 60%, 100% 100%, 0% 100%, 0% 60%, -40% 50%, 0% 40%)",
      }}
    />
  </div>
);

// Error Modal Component
interface ErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  error: string;
}
const ErrorModal: React.FC<ErrorModalProps> = ({ isOpen, onClose, error }) => {
  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center p-4"
        style={{ 
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          zIndex: 999999
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="relative max-w-md w-full mx-auto"
          style={{ zIndex: 999999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-[#1F2023] border border-red-500/30 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-red-500/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-full">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Error</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>

            </div>
            
            {/* Content */}
            <div className="p-6">
              <p className="text-gray-300 leading-relaxed">{error}</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

// Simple markdown formatter
const formatMarkdown = (text: string): string => {
  let formatted = text
    // Headers (order matters - longest first)
    .replace(/^###### (.*$)/gm, '<h6 class="text-sm font-medium text-gray-200 mt-3 mb-1">$1</h6>')
    .replace(/^##### (.*$)/gm, '<h5 class="text-sm font-semibold text-gray-100 mt-3 mb-1">$1</h5>')
    .replace(/^#### (.*$)/gm, '<h4 class="text-base font-semibold text-white mt-3 mb-2">$1</h4>')
    .replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold text-white mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold text-white mt-4 mb-2">$1</h2>')
    .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold text-white mt-4 mb-3">$1</h1>')
    
    // Bold and italic
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="italic text-gray-200">$1</em>')
    
    // Code blocks (must come before inline code)
    .replace(/```([\s\S]*?)```/g, '<pre class="bg-gray-900 rounded p-3 my-2 overflow-x-auto"><code class="text-green-400 text-sm">$1</code></pre>')
    .replace(/`(.*?)`/g, '<code class="bg-gray-800 px-1 py-0.5 rounded text-green-400 text-sm">$1</code>')
    
    // Lists
    .replace(/^\* (.*$)/gm, '<li class="ml-4 mb-1 text-gray-200">$1</li>')
    .replace(/^- (.*$)/gm, '<li class="ml-4 mb-1 text-gray-200">$1</li>')
    .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 mb-1 text-gray-200">$1</li>')
    
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer">$1</a>')
    
    // Paragraphs
    .replace(/\n\n/g, '</p><p class="mb-3 text-gray-200">')
    .replace(/\n/g, '<br/>');
    
  // Wrap in paragraph if not already wrapped
  if (!formatted.startsWith('<')) {
    formatted = '<p class="mb-3 text-gray-200">' + formatted + '</p>';
  }
  
  return formatted;
};

// Response Display Component
interface ResponseDisplayProps {
  response: string;
  isVisible: boolean;
  onClose: () => void;
}

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({ response, isVisible, onClose }) => {
  if (!isVisible || !response) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center p-4 z-[9999]"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 30,
            duration: 0.4
          }}
          className="relative max-w-xl w-full mx-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-br from-[#1a1b23] to-[#2a2b35] border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl max-h-[80vh] flex flex-col">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 animate-pulse" />
            
            {/* Header */}
            <div className="relative flex items-center justify-between p-4 border-b border-gray-700/30 flex-shrink-0">
              <div className="flex items-center gap-3">
                <motion.div 
                  className="p-2 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                >
                  <Sparkles className="w-4 h-4 text-blue-400" />
                </motion.div>
                <div>
                  <h3 className="text-lg font-semibold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  Analysis Complete
                  </h3>
                </div>
              </div>
              <button
                onClick={onClose}
                className="group p-2 hover:bg-white/10 rounded-lg transition-all duration-200"
              >
                <X className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
              </button>
            </div>
            
            {/* Scrollable Content */}
            <div className="relative overflow-y-auto flex-1 p-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="prose prose-invert prose-sm max-w-none"
              >
                <div className="bg-gradient-to-r from-gray-800/40 to-gray-700/20 rounded-xl p-4 border border-gray-600/30">
                  <div 
                    className="text-gray-100 leading-relaxed markdown-content"
                    dangerouslySetInnerHTML={{ __html: formatMarkdown(response) }}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};


// Main PromptInputBox Component
interface PromptInputBoxProps {
  onSend?: (message: string, parameters?: { useMemory: boolean; deviceType: 'mobile' | 'desktop' }, sessionIds?: string[]) => void;
  isLoading?: boolean;
  placeholder?: string;
  className?: string;
}
export const PromptInputBox = React.forwardRef((props: PromptInputBoxProps, ref: React.Ref<HTMLDivElement>) => {
  const { 
    onSend = () => {}, 
    isLoading = false, 
    placeholder = "Type your message here...", 
    className
  } = props;
  
  const [input, setInput] = React.useState("");
  const [isRecording, setIsRecording] = React.useState(false);
  const [useMemory, setUseMemory] = React.useState(true);
  const [deviceType, setDeviceType] = React.useState<'mobile' | 'desktop'>('desktop');
  const [useLocalModel, setUseLocalModel] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [response, setResponse] = React.useState<string>("");
  const [showResponse, setShowResponse] = React.useState(false);
  const promptBoxRef = React.useRef<HTMLDivElement>(null);

  // Function to display iframes for session IDs (supports 1 to infinity sessions)
  const displaySessionIframes = (sessionsData: Array<{subtask: string, session_id: string}>, mainTask?: string) => {
    // Create a container for iframes if it doesn't exist
    let iframeContainer = document.getElementById('session-iframes-container');
    
    // Dynamic sizing based on number of sessions
    const sessionCount = sessionsData.length;
    
    if (!iframeContainer) {
      iframeContainer = document.createElement('div');
      iframeContainer.id = 'session-iframes-container';
      let containerWidth = '600px';
      
      if (sessionCount === 1) {
        containerWidth = '800px';
      } else if (sessionCount <= 4) {
        containerWidth = '1200px';
      } else if (sessionCount <= 9) {
        containerWidth = '1600px';
      } else {
        containerWidth = '95vw';
      }
      
      iframeContainer.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 999;
        width: ${containerWidth};
        height: auto;
        max-height: 95vh;
        background: rgba(31, 32, 35, 0.98);
        border-radius: 12px;
        border: 1px solid #444444;
        backdrop-filter: blur(20px);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
        display: flex;
        flex-direction: column;
        overflow-y: auto;
      `;
      document.body.appendChild(iframeContainer);
    }

    // Clear existing iframes
    iframeContainer.innerHTML = '';

    // Header with title and controls
    const header = document.createElement('div');
    header.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px 12px;
      border-bottom: 1px solid #444;
      flex-shrink: 0;
    `;

    const title = document.createElement('div');
    title.textContent = `Browser Sessions (${sessionCount})`;
    title.style.cssText = `
      color: #fff;
      font-size: 16px;
      font-weight: 600;
    `;

    const closeButton = document.createElement('button');
    closeButton.textContent = '×';
    closeButton.style.cssText = `
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid #666;
      color: #fff;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      line-height: 1;
      transition: background 0.2s;
    `;
    closeButton.onmouseover = () => closeButton.style.background = 'rgba(255, 255, 255, 0.2)';
    closeButton.onmouseout = () => closeButton.style.background = 'rgba(255, 255, 255, 0.1)';
    closeButton.onclick = () => {
      if (iframeContainer && iframeContainer.parentNode) {
        iframeContainer.parentNode.removeChild(iframeContainer);
      }
    };

    header.appendChild(title);
    header.appendChild(closeButton);
    iframeContainer.appendChild(header);

    // Task and Parameters Display
    const taskDisplay = document.createElement('div');
    taskDisplay.style.cssText = `
      padding: 20px 20px 12px;
      border-bottom: 1px solid #444;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(147, 51, 234, 0.05) 100%);
      backdrop-filter: blur(10px);
    `;

    // Task section
    if (mainTask) {
      const taskSection = document.createElement('div');
      taskSection.style.cssText = `
        margin-bottom: 16px;
      `;

      const taskLabel = document.createElement('div');
      taskLabel.textContent = 'MAIN TASK';
      taskLabel.style.cssText = `
        font-size: 12px;
        font-weight: 700;
        color: #60A5FA;
        margin-bottom: 8px;
        letter-spacing: 0.5px;
        text-transform: uppercase;
      `;

      const taskContent = document.createElement('div');
      taskContent.textContent = mainTask;
      taskContent.style.cssText = `
        background: rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 12px 16px;
        color: #E5E7EB;
        font-size: 14px;
        line-height: 1.5;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        word-wrap: break-word;
      `;

      taskSection.appendChild(taskLabel);
      taskSection.appendChild(taskContent);
      taskDisplay.appendChild(taskSection);
    }

    // Parameters section
    const paramsSection = document.createElement('div');
    paramsSection.style.cssText = `
      margin-bottom: 8px;
    `;

    const paramsLabel = document.createElement('div');
    paramsLabel.textContent = 'CONFIGURATION';
    paramsLabel.style.cssText = `
      font-size: 12px;
      font-weight: 700;
      color: #34D399;
      margin-bottom: 12px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    `;

    const paramsGrid = document.createElement('div');
    paramsGrid.style.cssText = `
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    `;

    // Memory parameter
    const memoryParam = document.createElement('div');
    memoryParam.style.cssText = `
      display: flex;
      align-items: center;
      gap: 8px;
      background: ${useMemory ? 'rgba(16, 185, 129, 0.15)' : 'rgba(107, 114, 128, 0.15)'};
      border: 1px solid ${useMemory ? '#10B981' : '#6B7280'};
      color: ${useMemory ? '#10B981' : '#9CA3AF'};
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    `;
    memoryParam.innerHTML = 'Memory: ' + (useMemory ? 'Enabled' : 'Disabled');

    // Device parameter
    const deviceParam = document.createElement('div');
    const isDesktop = deviceType === 'desktop';
    deviceParam.style.cssText = `
      display: flex;
      align-items: center;
      gap: 8px;
      background: ${isDesktop ? 'rgba(59, 130, 246, 0.15)' : 'rgba(249, 115, 22, 0.15)'};
      border: 1px solid ${isDesktop ? '#3B82F6' : '#F97316'};
      color: ${isDesktop ? '#3B82F6' : '#F97316'};
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    `;
    deviceParam.innerHTML = (isDesktop ? 'Desktop' : 'Mobile');

    // Session count parameter
    const sessionParam = document.createElement('div');
    sessionParam.style.cssText = `
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(147, 51, 234, 0.15);
      border: 1px solid #9333EA;
      color: #A855F7;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 500;
    `;
    sessionParam.innerHTML = sessionsData.length + (sessionsData.length === 1 ? ' Session' : ' Sessions');

    paramsGrid.appendChild(memoryParam);
    paramsGrid.appendChild(deviceParam);
    paramsGrid.appendChild(sessionParam);

    paramsSection.appendChild(paramsLabel);
    paramsSection.appendChild(paramsGrid);
    taskDisplay.appendChild(paramsSection);

    iframeContainer.appendChild(taskDisplay);

    // Content area - no scroll, auto height
    const contentArea = document.createElement('div');
    contentArea.style.cssText = `
      padding: 16px;
      overflow: visible;
    `;

    // Grid container for iframes - responsive layout
    const gridContainer = document.createElement('div');
    let gridCols = 1;
    let iframeWidth = '100%';
    let iframeHeight = '300px';
    
    if (sessionCount === 1) {
      gridCols = 1;
      iframeWidth = '100%';
      iframeHeight = '500px';
    } else if (sessionCount === 2) {
      gridCols = 2;
      iframeWidth = '100%';
      iframeHeight = '400px';
    } else if (sessionCount <= 4) {
      gridCols = 2;
      iframeWidth = '100%';
      iframeHeight = '350px';
    } else if (sessionCount <= 6) {
      gridCols = 3;
      iframeWidth = '100%';
      iframeHeight = '300px';
    } else if (sessionCount <= 9) {
      gridCols = 3;
      iframeWidth = '100%';
      iframeHeight = '280px';
    } else {
      gridCols = 4;
      iframeWidth = '100%';
      iframeHeight = '250px';
    }
    
    gridContainer.style.cssText = `
      display: grid;
      grid-template-columns: repeat(${gridCols}, 1fr);
      gap: 12px;
      width: 100%;
    `;

    // Create iframes for each session
    sessionsData.forEach((sessionData, index) => {
      const { subtask, session_id } = sessionData;
      const iframeWrapper = document.createElement('div');
      iframeWrapper.style.cssText = `
        display: flex;
        flex-direction: column;
        border: 1px solid #555;
        border-radius: 8px;
        overflow: hidden;
        background: #000;
        transition: border-color 0.2s;
      `;
      iframeWrapper.onmouseover = () => {
        iframeWrapper.style.borderColor = '#777';
        sessionLabel.style.borderColor = '#777';
      };
      iframeWrapper.onmouseout = () => {
        iframeWrapper.style.borderColor = '#555';
        sessionLabel.style.borderColor = '#555';
      };

      const sessionLabel = document.createElement('div');
      sessionLabel.style.cssText = `
        color: #fff;
        padding: 8px 12px;
        background: rgba(0, 0, 0, 0.9);
        border: 1px solid #555;
        border-bottom: none;
        border-radius: 8px 8px 0 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        line-height: 1.4;
        margin-bottom: 0;
      `;

      const sessionTitle = document.createElement('div');
      sessionTitle.textContent = `Session ${index + 1}`;
      sessionTitle.style.cssText = `
        font-weight: 700;
        color: #60A5FA;
        margin-bottom: 4px;
        font-size: 13px;
        letter-spacing: 0.5px;
      `;

      const subtaskContent = document.createElement('div');
      subtaskContent.textContent = subtask.length > 80 ? subtask.substring(0, 77) + '...' : subtask;
      subtaskContent.style.cssText = `
        color: #E5E7EB;
        font-size: 11px;
        line-height: 1.3;
        font-weight: 500;
      `;

      sessionLabel.appendChild(sessionTitle);
      sessionLabel.appendChild(subtaskContent);

      // Create iframe container
      const iframeContainer = document.createElement('div');
      iframeContainer.style.cssText = `
        position: relative;
        flex: 1;
      `;

      const iframe = document.createElement('iframe');
      iframe.src = `https://live.anchorbrowser.io?sessionId=${session_id}`;
      iframe.style.cssText = `
        width: ${iframeWidth};
        height: ${iframeHeight};
        border: none;
        display: block;
      `;
      iframe.title = `Browser Session ${session_id} - ${subtask}`;
      
      // Add loading indicator
      iframe.onload = () => {
        sessionLabel.style.background = 'rgba(16, 185, 129, 0.8)';
        setTimeout(() => {
          sessionLabel.style.background = 'rgba(0, 0, 0, 0.9)';
        }, 2000);
      };

      iframeContainer.appendChild(iframe);
      iframeWrapper.appendChild(sessionLabel);
      iframeWrapper.appendChild(iframeContainer);
      gridContainer.appendChild(iframeWrapper);
    });

    contentArea.appendChild(gridContainer);
    iframeContainer.appendChild(contentArea);

    // Add session count indicator in corner if many sessions
    if (sessionsData.length > 10) {
      const countIndicator = document.createElement('div');
      countIndicator.textContent = `${sessionsData.length} sessions`;
      countIndicator.style.cssText = `
        position: absolute;
        bottom: 16px;
        right: 16px;
        background: rgba(16, 185, 129, 0.9);
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        z-index: 2;
      `;
      iframeContainer.appendChild(countIndicator);
    }

    console.log(`Session iframes displayed for ${sessionsData.length} sessions:`, sessionsData.map(s => `${s.session_id}: ${s.subtask}`));
  };

  // Updated to use the actual server parameters
  const handleParameterChange = async (param: string, value: any) => {
    // Update local state only - no server requests
    if (param === 'use_memory') {
      setUseMemory(value);
    } else if (param === 'device_type') {
      setDeviceType(value);
    } else if (param === 'model') {
      setUseLocalModel(value);
    }
  };

  const handleSubmit = async () => {
    if (input.trim() && !isSubmitting) {
      setIsSubmitting(true);
      setError(null); // Clear any previous errors
      const formattedInput = input.trim();
      
      // Send request to local server with current parameters
      const baseApiUrl = 'http://localhost:8001';
      
      try {
        // Step 1: Start browsers and get session data
        console.log('Starting browsers...');
        let startBrowserResponse;
        let sessionsData = [];
        
        try {
          startBrowserResponse = await fetch(`${baseApiUrl}/start-browser`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({
              task: formattedInput,
              device_type: deviceType,
            }),
          });
          
          if (!startBrowserResponse.ok) {
            throw new Error(`Failed to start browsers: ${startBrowserResponse.status}`);
          }
          
          const startBrowserData = await startBrowserResponse.json();
          // Expect format: [{"subtask": subtask, "session_id": session_id}, ...]
          sessionsData = startBrowserData || [];
          
          console.log('Browser sessions started:', sessionsData);
          
          // Display iframes for each session
          if (sessionsData.length > 0) {
            displaySessionIframes(sessionsData, formattedInput);
          }
        } catch (browserError) {
          console.error('Browser start error:', browserError);
          if (browserError instanceof TypeError && browserError.message.includes('Failed to fetch')) {
            throw new Error('Unable to connect to server for browser startup. Please check if the server is running on localhost:8001 and has CORS enabled.');
          }
          throw browserError;
        }
        
        // Step 2: Start task with session IDs
        console.log('Starting task...');
        console.log(JSON.stringify({
          task: formattedInput,
          use_memory: useMemory,
          sessions: sessionsData,
          device_type: deviceType,
        }));
        try {
          const startTaskResponse = await fetch(`${baseApiUrl}/start-task`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: JSON.stringify({
              task: formattedInput,
              use_memory: useMemory,
              sessions: sessionsData,
              device_type: deviceType,
              model: useLocalModel ? 'local' : undefined,
            }),
          });
          
          if (!startTaskResponse.ok) {
            throw new Error(`Failed to start task: ${startTaskResponse.status}`);
          }
          
          const startTaskData = await startTaskResponse.json();
          console.log('Task response:', startTaskData);
          
          // Check if server returned final_answer
          if (startTaskData.final_answer) {
            // Close iframes modal first
            const iframeContainer = document.getElementById('session-iframes-container');
            if (iframeContainer && iframeContainer.parentNode) {
              iframeContainer.parentNode.removeChild(iframeContainer);
            }
            
            // Then show the response
            setResponse(startTaskData.final_answer);
            setShowResponse(true);
          }
          
        } catch (taskError) {
          console.error('Task start error:', taskError);
          if (taskError instanceof TypeError && taskError.message.includes('Failed to fetch')) {
            throw new Error('Unable to connect to server for task startup. Please check if the server is running on localhost:8001 and has CORS enabled.');
          }
          throw taskError;
        }
        
        // Pass the original message and parameters to parent component
        onSend(formattedInput, { useMemory, deviceType }, sessionsData.map(s => s.session_id));
        setInput("");
        
      } catch (error) {
        console.error('Error sending request to server:', error);
        
        // Set user-friendly error message
        let errorMessage = "Something went wrong. Please try again.";
        if (error instanceof Error) {
          if (error.message.includes('Failed to start browsers')) {
            errorMessage = "Unable to start browser sessions. Please check if the server is running.";
          } else if (error.message.includes('Failed to start task')) {
            errorMessage = "Failed to start the task. Please try again.";
          } else if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
            errorMessage = "Unable to connect to the server. Please check if the server is running on localhost:8001 and has CORS enabled.";
          } else if (error.message.includes('CORS') || error.message.includes('Access-Control-Allow-Origin')) {
            errorMessage = "CORS error: The server needs to allow requests from this origin. Please configure CORS on your server.";
          } else {
            errorMessage = error.message;
          }
        }
        
        setError(errorMessage);
        console.log('Setting error:', errorMessage);
        
        // Still call onSend even if server request fails
        onSend(formattedInput, { useMemory, deviceType }, []);
        setInput("");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleStartRecording = () => console.log("Started recording");

  const handleStopRecording = (duration: number) => {
    console.log(`Stopped recording after ${duration} seconds`);
    setIsRecording(false);
    onSend(`[Voice message - ${duration} seconds]`, { useMemory, deviceType }, []);
  };

  const hasContent = input.trim() !== "";

  return (
    <>
      <ErrorModal 
        isOpen={!!error} 
        onClose={() => setError(null)} 
        error={error || ""} 
      />
      <ResponseDisplay
        response={response}
        isVisible={showResponse}
        onClose={() => setShowResponse(false)}
      />
      <PromptInput
        value={input}
        onValueChange={setInput}
        isLoading={isLoading || isSubmitting}
        onSubmit={handleSubmit}
        className={cn(
          "w-full bg-[#1F2023] border-[#444444] shadow-[0_8px_30px_rgba(0,0,0,0.24)] transition-all duration-300 ease-in-out",
          isRecording && "border-red-500/70",
          isSubmitting && "border-blue-500/70",
          isLoading && !isSubmitting && "border-red-500/70",
          className
        )}
        disabled={isLoading || isRecording || isSubmitting}
        ref={ref || promptBoxRef}
      >
        <div
          className={cn(
            "transition-all duration-300",
            isRecording ? "h-0 overflow-hidden opacity-0" : "opacity-100"
          )}
        >
          <PromptInputTextarea
            placeholder={placeholder}
            className="text-base"
          />
        </div>

        {isRecording && (
          <VoiceRecorder
            isRecording={isRecording}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
          />
        )}

        <PromptInputActions className="flex items-center justify-between gap-2 p-0 pt-2">
          <div
            className={cn(
              "flex items-center gap-1 transition-opacity duration-300",
              isRecording ? "opacity-0 invisible h-0" : "opacity-100 visible"
            )}
          >
            <div className="flex items-center">
              {/* use_memory parameter */}
              <button
                type="button"
                onClick={() => handleParameterChange('use_memory', !useMemory)}
                className={cn(
                  "rounded-full transition-all flex items-center gap-1 px-2 py-1 border h-8",
                  useMemory
                    ? "bg-[#10B981]/15 border-[#10B981] text-[#10B981]"
                    : "bg-transparent border-transparent text-[#9CA3AF] hover:text-[#D1D5DB]"
                )}
              >
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <motion.div
                    animate={{ rotate: useMemory ? 360 : 0, scale: useMemory ? 1.1 : 1 }}
                    whileHover={{ rotate: useMemory ? 360 : 15, scale: 1.1, transition: { type: "spring", stiffness: 300, damping: 10 } }}
                    transition={{ type: "spring", stiffness: 260, damping: 25 }}
                  >
                    <Database className={cn("w-4 h-4", useMemory ? "text-[#10B981]" : "text-inherit")} />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {useMemory && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: "auto", opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs overflow-hidden whitespace-nowrap text-[#10B981] flex-shrink-0"
                    >
                      Memory
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <CustomDivider />

              {/* device_type parameter */}
              <button
                type="button"
                onClick={() => handleParameterChange('device_type', deviceType === 'desktop' ? 'mobile' : 'desktop')}
                className={cn(
                  "rounded-full transition-all flex items-center gap-1 px-2 py-1 border h-8",
                  deviceType === 'mobile'
                    ? "bg-[#F97316]/15 border-[#F97316] text-[#F97316]"
                    : "bg-[#3B82F6]/15 border-[#3B82F6] text-[#3B82F6]"
                )}
              >
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <motion.div
                    animate={{ rotate: 0, scale: 1.1 }}
                    whileHover={{ rotate: 15, scale: 1.1, transition: { type: "spring", stiffness: 300, damping: 10 } }}
                    transition={{ type: "spring", stiffness: 260, damping: 25 }}
                  >
                    {deviceType === 'mobile' ? (
                      <Smartphone className="w-4 h-4 text-[#F97316]" />
                    ) : (
                      <Monitor className="w-4 h-4 text-[#3B82F6]" />
                    )}
                  </motion.div>
                </div>
                <AnimatePresence>
                  <motion.span
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "auto", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "text-xs overflow-hidden whitespace-nowrap flex-shrink-0",
                      deviceType === 'mobile' ? "text-[#F97316]" : "text-[#3B82F6]"
                    )}
                  >
                  {deviceType === 'mobile' ? 'Mobile' : 'Desktop'}
                  </motion.span>
                </AnimatePresence>
              </button>

              <CustomDivider />

              {/* local model parameter */}
              <button
                type="button"
                onClick={() => handleParameterChange('model', !useLocalModel)}
                className={cn(
                  "rounded-full transition-all flex items-center gap-1 px-2 py-1 border h-8",
                  useLocalModel
                    ? "bg-[#A855F7]/15 border-[#A855F7] text-[#A855F7]"
                    : "bg-transparent border-transparent text-[#9CA3AF] hover:text-[#D1D5DB]",
                )}
              >
                <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <motion.div
                    animate={{ rotate: 0, scale: useLocalModel ? 1.1 : 1 }}
                    whileHover={{ rotate: 15, scale: 1.1, transition: { type: "spring", stiffness: 300, damping: 10 } }}
                    transition={{ type: "spring", stiffness: 260, damping: 25 }}
                  >
                    <Zap className={cn("w-4 h-4", useLocalModel ? "text-[#A855F7]" : "text-inherit")} />
                  </motion.div>
                </div>
                <AnimatePresence>
                  {useLocalModel && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: "auto", opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs overflow-hidden whitespace-nowrap text-[#A855F7] flex-shrink-0"
                    >
                      Local
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            {/* Model logos */}
            <div className="flex items-center gap-1.5 ml-2">
              {[
                { name: 'Claude', src: '/supported-models/claude.png' },
                { name: 'GPT', src: '/supported-models/gpt.png' },
                { name: 'Grok', src: '/supported-models/grok.png' },
                { name: 'Gemini', src: '/supported-models/gemini.png' },
                { name: 'Meta', src: '/supported-models/meta.png' }
              ].map((model, index) => (
                <div key={model.name} className="relative group">
                  <div className="w-7 h-7 rounded-full overflow-hidden border border-gray-500/40 hover:border-gray-300/60 transition-all duration-200 hover:scale-110 bg-white/90 hover:bg-white shadow-sm hover:shadow-md">
                    <img 
                      src={model.src} 
                      alt={`${model.name} AI Model`}
                      className={`w-full h-full ${['GPT', 'Grok', 'Gemini'].includes(model.name) ? 'object-cover' : 'object-contain p-0.5'}`}
                      onError={(e) => {
                        // Fallback to a default icon if image fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        console.warn(`Failed to load ${model.name} logo from ${model.src}`);
                      }}
                    />
                  </div>
                  {/* Tooltip on hover */}
                  <div className="absolute -top-9 left-1/2 transform -translate-x-1/2 bg-gray-900/95 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-20 shadow-lg border border-gray-700/50">
                    {model.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <PromptInputAction
            tooltip={
              isSubmitting
                ? "Submitting..."
                : isLoading
                ? "Stop generation"
                : isRecording
                ? "Stop recording"
                : hasContent
                ? "Send message"
                : "Voice message"
            }
          >
            <Button
              variant="default"
              size="icon"
              className={cn(
                "h-8 w-8 rounded-full transition-all duration-200",
                isSubmitting
                  ? "!bg-blue-500 hover:!bg-blue-600 !text-white"
                  : isRecording
                  ? "bg-transparent hover:bg-gray-600/30 text-red-500 hover:text-red-400"
                  : hasContent
                  ? "bg-white hover:bg-white/80 text-[#1F2023]"
                  : "bg-transparent hover:bg-gray-600/30 text-[#9CA3AF] hover:text-[#D1D5DB]"
              )}
              onClick={() => {
                if (isSubmitting) return;
                if (isRecording) setIsRecording(false);
                else if (hasContent) handleSubmit();
                else setIsRecording(true);
              }}
              disabled={(isLoading && !hasContent) || isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin !text-white" style={{ color: '#ffffff !important' }} />
              ) : isLoading ? (
                <Square className="h-4 w-4 fill-[#1F2023] animate-pulse" />
              ) : isRecording ? (
                <StopCircle className="h-5 w-5 text-red-500" />
              ) : hasContent ? (
                <ArrowUp className="h-4 w-4 text-[#1F2023]" />
              ) : (
                <Mic className="h-5 w-5 text-[#1F2023] transition-colors" />
              )}
            </Button>
          </PromptInputAction>
        </PromptInputActions>
      </PromptInput>
    </>
  );
});
PromptInputBox.displayName = "PromptInputBox";
