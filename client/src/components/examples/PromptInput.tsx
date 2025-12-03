import { useState } from "react";
import { PromptInput } from "../PromptInput";

export default function PromptInputExample() {
  const [value, setValue] = useState("");
  
  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <PromptInput value={value} onChange={setValue} />
    </div>
  );
}
