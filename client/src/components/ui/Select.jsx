import { Children, useId, useState, useRef, useEffect } from "react";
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
  searchable = true,
  searchPlaceholder = "Search...",
  compact = false,
  inline = false,
  prefix,
  children,
  ...props
}) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [inner, setInner] = useState(props.defaultValue ?? "");
  // With a `value` prop the parent decides what is selected (filters, Clear)
  const selected = props.value ?? inner;
  const containerRef = useRef(null);

  // toArray flattens a fixed <option> followed by a mapped list
  const options = Children.toArray(children)
    .filter((child) => child.type === "option")
    .map((child) => ({
      value: child.props.value ?? child.props.children,
      label: child.props.children,
      disabled: child.props.disabled,
    }));

  const selectedOption = options.find(
    (option) => String(option.value) === String(selected),
  );

  const filteredOptions = options.filter((option) =>
    String(option.label).toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (option.disabled) return;

    setInner(option.value);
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
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault(); // close the list, not a surrounding dialog
        setOpen(false);
        setSearch("");
      }}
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
            "flex w-full cursor-pointer items-center justify-between gap-2 border border-line px-4 text-sm transition-colors",
            compact
              ? "h-10 rounded-[10px] bg-[#f8fafd] font-medium"
              : "h-11 rounded-md bg-surface",
            "outline-none focus:border-brand focus:ring-0",
            error && "border-danger",
          )}
        >
          <span
            className={cn(
              "truncate",
              selectedOption ? "text-ink" : "text-ink-soft",
            )}
          >
            {prefix}
            {selectedOption?.label ?? placeholder}
          </span>

          <ChevronDown
            size={18}
            className={cn(
              "shrink-0 text-ink-soft transition-transform",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <div
            className={cn(
              "mt-2 overflow-hidden rounded-xl border border-line bg-surface",
              !inline && "absolute left-0 right-0 top-full z-30 shadow-lg",
            )}
          >
            {searchable && (
              <div className="border-b border-line p-2">
                <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-muted px-3 focus-within:border-brand">
                  <Search size={16} className="shrink-0 text-ink-soft" />

                  <input
                    autoFocus
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft"
                  />
                </div>
              </div>
            )}

            <ul
              role="listbox"
              className={cn("p-1.5", !inline && "max-h-52 overflow-y-auto")}
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => {
                  const isSelected = String(option.value) === String(selected);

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
                          option.disabled && "cursor-not-allowed opacity-50",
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
                  No match found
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