import { Show, type Component, type JSX } from "solid-js";

// Wrapping native inputs in a Component isolates reactive props so the DOM
// node isn't recreated on each keystroke when used inside FormField (which
// re-renders on reactive `error` changes). Without this, focus is lost.
export const Input: Component<JSX.IntrinsicElements["input"]> = (props) => (
  <input {...props} />
);

export const Textarea: Component<JSX.IntrinsicElements["textarea"]> = (
  props,
) => <textarea {...props} />;

export const FormField: Component<{
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  children: JSX.Element;
}> = (props) => {
  return (
    <div style={{ "margin-bottom": "14px" }}>
      <div
        class="flex items-center justify-between"
        style={{ "margin-bottom": "4px" }}
      >
        <label
          style={{
            "font-size": "12px",
            "font-weight": 500,
            color: "var(--ink-2)",
          }}
        >
          {props.label}
        </label>
        <Show when={props.optional}>
          <span style={{ color: "var(--ink-4)", "font-size": "11px" }}>
            Optional
          </span>
        </Show>
      </div>
      {props.children}
      <Show when={props.error}>
        <div
          style={{
            color: "oklch(55% 0.18 25)",
            "font-size": "11px",
            "margin-top": "4px",
          }}
        >
          {props.error}
        </div>
      </Show>
      <Show when={props.hint && !props.error}>
        <div
          style={{
            color: "var(--ink-4)",
            "font-size": "11px",
            "margin-top": "4px",
            "line-height": 1.4,
          }}
        >
          {props.hint}
        </div>
      </Show>
    </div>
  );
};
