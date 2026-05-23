import React, { createContext, useContext, useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

interface SelectContextType {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  selectedLabel: string;
  setSelectedLabel: (label: string) => void;
}

const SelectContext = createContext<SelectContextType | undefined>(undefined);

export const Select: React.FC<{
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}> = ({ value: controlledValue, defaultValue = "", onValueChange, children }) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState("");

  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const handleValueChange = (newValue: string) => {
    if (controlledValue === undefined) {
      setInternalValue(newValue);
    }
    if (onValueChange) {
      onValueChange(newValue);
    }
    setOpen(false);
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <SelectContext.Provider
      value={{
        value,
        onValueChange: handleValueChange,
        open,
        setOpen,
        selectedLabel,
        setSelectedLabel,
      }}
    >
      <div ref={containerRef} className="relative w-full">
        {children}
      </div>
    </SelectContext.Provider>
  );
};

export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className = "", children, ...props }, ref) => {
  const context = useContext(SelectContext);
  if (!context) throw new Error("SelectTrigger must be used inside a Select component");

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => context.setOpen(!context.open)}
      className={`w-full flex items-center justify-between theme-input px-3.5 py-2 text-xs font-semibold focus:border-(--accent) transition-all select-none hover:bg-(--muted-bg) text-left active:scale-[0.99] h-10 ${className}`}
      {...props}
    >
      {children || <span>{context.selectedLabel || "Select option"}</span>}
      <ChevronDown
        className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${context.open ? "rotate-180 text-(--accent)" : ""}`}
      />
    </button>
  );
});
SelectTrigger.displayName = "SelectTrigger";

export const SelectValue: React.FC<{ placeholder?: string; className?: string }> = ({
  placeholder = "Select option",
  className = "",
}) => {
  const context = useContext(SelectContext);
  if (!context) throw new Error("SelectValue must be used inside a Select component");

  return (
    <span className={`truncate font-semibold text-(--foreground) ${className}`}>
      {context.selectedLabel || placeholder}
    </span>
  );
};

export const SelectContent: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  const context = useContext(SelectContext);
  if (!context) throw new Error("SelectContent must be used inside a Select component");

  if (!context.open) return null;

  return (
    <div
      className={`absolute top-full left-0 right-0 mt-1.5 z-50 theme-card p-1.5 bg-(--card-bg) shadow-2xl animate-fadeIn max-h-60 overflow-y-auto ${className}`}
    >
      {children}
    </div>
  );
};

export const SelectItem = React.forwardRef<
  HTMLDivElement,
  { value: string; children: React.ReactNode; className?: string }
>(({ value, children, className = "" }, ref) => {
  const context = useContext(SelectContext);
  if (!context) throw new Error("SelectItem must be used inside a Select component");

  const isSelected = context.value === value;

  useEffect(() => {
    if (isSelected) {
      context.setSelectedLabel(typeof children === "string" ? children : "");
    }
  }, [isSelected, children]);

  const handleSelect = () => {
    context.onValueChange(value);
    context.setSelectedLabel(typeof children === "string" ? children : "");
  };

  return (
    <div
      ref={ref}
      onClick={handleSelect}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer select-none transition-all ${
        isSelected
          ? "bg-indigo-650 text-white font-bold"
          : "text-(--muted) hover:text-(--foreground) hover:bg-(--muted-bg)"
      } ${className}`}
    >
      <span className="truncate pr-4">{children}</span>
      {isSelected && <Check className="w-3.5 h-3.5 text-white flex-shrink-0" />}
    </div>
  );
});
SelectItem.displayName = "SelectItem";

export const SelectGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="space-y-0.5">{children}</div>;
};

export const SelectLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-(--muted)">
      {children}
    </div>
  );
};
