import { ChangeEvent, KeyboardEvent, useState } from "react";
import { stickApi } from "../../api/stickApi";
import { validateFileForUpload } from "../../utils/fileValidation";
import { STickEmojiPicker } from "./STickEmojiPicker";
import { STickUploadProgress } from "./STickUploadProgress";

type Props = {
  disabled: boolean;
  onSend: (content: string, attachmentIds: string[]) => Promise<void>;
};

export const STickComposer = ({ disabled, onSend }: Props) => {
  const [value, setValue] = useState("");
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const submit = async () => {
    if (!value.trim() || disabled || isSending) return;
    setIsSending(true);
    await onSend(value, attachmentIds);
    setValue("");
    setAttachmentIds([]);
    setIsSending(false);
  };

  const onFileInput = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const validation = validateFileForUpload(file);
    if (!validation.valid) {
      setUploadError(validation.reason);
      return;
    }
    try {
      setUploadError(null);
      setUploadProgress(10);
      const uploaded = await stickApi.attachments.upload(file);
      setUploadProgress(100);
      setAttachmentIds((prev) => [...prev, uploaded.id]);
      setTimeout(() => setUploadProgress(null), 500);
    } catch {
      setUploadProgress(null);
      setUploadError("Falha no upload do arquivo.");
    }
  };

  const onKeyDown = async (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      await submit();
    }
  };

  return (
    <div style={{ borderTop: "1px solid #eee", padding: 12 }}>
      <textarea
        value={value}
        onKeyDown={onKeyDown}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Escreva uma mensagem..."
        style={{ width: "100%", minHeight: 70 }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <label>
          Anexo
          <input type="file" onChange={onFileInput} style={{ display: "none" }} />
        </label>
        <button onClick={() => void submit()} disabled={disabled || isSending}>
          {isSending ? "Enviando..." : "Enviar"}
        </button>
      </div>
      {uploadProgress !== null ? <STickUploadProgress progress={uploadProgress} /> : null}
      {uploadError ? <small style={{ color: "#c00" }}>{uploadError}</small> : null}
      <div style={{ marginTop: 8 }}>
        <STickEmojiPicker onSelect={(emoji) => setValue((prev) => `${prev}${emoji}`)} />
      </div>
    </div>
  );
};
