import { useId, useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import { cn } from "../../utils/cn.js";

const Select = ({
  id: idProp,
  label,
  className,
  ref,
  error,
  hint,
  placeholder = "Select an option",
  children,
  ...props
}) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(props.defaultValue ?? "");
  const containerRef = useRef(null);

  const options = [];

  // Read options from children
  const readOptions = (items) => {
    items.forEach((child) => {
      if (!child || typeof child !== "object") return;

      if (child.type === "option") {
        options.push({
          value: child.props.value ?? child.props.children,
          label: child.props.children,
          disabled: child.props.disabled,
        });
      }
    });
  };

  const childArray = Array.isArray(children) ? children : [children];
  readOptions(childArray);

  const selectedOption = options.find(
    (option) => String(option.value) === String(selected)
  );

  const filteredOptions = options.filter((option) =>
    String(option.label).toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (option.disabled) return;

    setSelected(option.value);
    setOpen(false);
    setSearch("");

    props.onChange?.({
      target: {
        name: props.name,
        value: option.value,
      },
      type: "change",
    });
  };

  return (
    <div
      ref={containerRef}
      className={cn("flex flex-col gap-1.5", className)}
    >
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}

      <input
        type="hidden"
        name={props.name}
        ref={ref}
        value={selected}
        readOnly
      />

      <div className="relative">
        <button
          id={id}
          type="button"
          onClick={() => setOpen((value) => !value)}
          onBlur={props.onBlur}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-invalid={Boolean(error)}
          className={cn(
            "flex h-11 w-full items-center justify-between rounded-md border border-line bg-surface px-4 text-sm transition-colors",
            "outline-none focus:border-brand focus:ring-0",
            error && "border-danger"
          )}
        >
          <span className={selectedOption ? "text-ink" : "text-ink-soft"}>
            {selectedOption?.label ?? placeholder}
          </span>

          <ChevronDown
            size={18}
            className={cn(
              "text-ink-soft transition-transform",
              open && "rotate-180"
            )}
          />
        </button>

        {open && (
          <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
            <div className="border-b border-line p-2">
              <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-muted px-3 focus-within:border-brand">
                <Search size={16} className="shrink-0 text-ink-soft" />

                <input
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search district..."
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft"
                />
              </div>
            </div>

            <ul
              role="listbox"
              className="max-h-52 overflow-y-auto p-1.5"
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected =
                    String(option.value) === String(selected);

                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={option.disabled}
                        onClick={() => handleSelect(option)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                          "hover:bg-brand-soft hover:text-brand",
                          isSelected && "bg-brand-soft font-medium text-brand",
                          option.disabled && "cursor-not-allowed opacity-50"
                        )}
                      >
                        {option.label}

                        {isSelected && <Check size={16} />}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-4 text-center text-sm text-ink-soft">
                  No district found
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {(error || hint) && (
        <p
          id={`${id}-msg`}
          className={cn("text-xs", error ? "text-danger" : "text-ink-soft")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
};

export default Select;