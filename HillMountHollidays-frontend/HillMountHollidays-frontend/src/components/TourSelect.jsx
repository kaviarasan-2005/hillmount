import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function TourSelect({ label, value, options, onChange, disabled = false, placeholder = "Select an option", icon: Icon }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const id = useId();
  const selected = options.find((option) => option.value === value);
  const expanded = open && !disabled;

  useEffect(() => {
    if (!expanded) return;
    const close = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [expanded]);

  useEffect(() => {
    if (expanded) menu.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, expanded]);

  const choose = (option) => {
    onChange(option.value);
    setOpen(false);
    trigger.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (disabled || !options.length) return;
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (!expanded) {
        setActive(Math.max(0, options.findIndex((option) => option.value === value)));
        setOpen(true);
      } else if (event.key === "Enter" || event.key === " ") {
        if (options[active]) choose(options[active]);
      } else {
        setActive((current) => event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      }
    }
  };

  return (
    <div ref={root} className="relative min-w-0">
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={`${id}-options`}
        aria-haspopup="listbox"
        aria-activedescendant={expanded ? `${id}-option-${active}` : undefined}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        onClick={() => {
          setActive(Math.max(0, options.findIndex((option) => option.value === value)));
          setOpen(!expanded);
        }}
        className={`flex min-h-12 w-full items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left text-[13px] font-semibold text-gray-800 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 ${expanded ? "border-[#1E88E5] ring-4 ring-blue-50" : "border-gray-200 hover:border-blue-300"}`}
      >
        {Icon && <Icon size={18} className="shrink-0 text-[#1E88E5]" aria-hidden="true" />}
        <span className="min-w-0 flex-1 break-words">{selected?.label || placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && (
        <div ref={menu} id={`${id}-options`} role="listbox" aria-label={label} className="absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-gray-100 bg-white p-1.5 shadow-xl shadow-slate-200/60">
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              data-index={index}
              role="option"
              aria-selected={option.value === value}
              onPointerMove={() => setActive(index)}
              onClick={() => choose(option)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3 text-[13px] transition-colors ${option.value === value ? "bg-blue-50 font-semibold text-[#1E88E5]" : active === index ? "bg-gray-50 text-gray-900" : "text-gray-600"} ${active === index ? "ring-1 ring-inset ring-blue-200" : ""}`}
            >
              <span className="min-w-0 break-words">{option.label}</span>
              {option.value === value && <Check size={16} className="shrink-0" aria-hidden="true" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
