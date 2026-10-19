// Shared Tailwind classes, so labels and text boxes look the same everywhere
export const labelClass =
  "mb-2 block text-xs font-medium tracking-wider text-muted uppercase";

// No border colour here: each box adds its own (normal, or red for errors)
export const fieldClass =
  "w-full rounded-xl border bg-field px-4 py-3 outline-none transition placeholder:text-muted focus:ring-4";

// The normal border colours for a text box
export const fieldBorderClass =
  "border-border focus:border-accent focus:ring-accent-soft";

// Red border colours for a text box with a problem
export const fieldErrorClass =
  "border-danger focus:border-danger focus:ring-danger/20";
