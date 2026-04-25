import { StickAttachment } from "../../types/stick";

export const STickFilePreview = ({ attachment }: { attachment: StickAttachment }) => {
  const fileUrl = attachment.downloadUrl ?? undefined;

  if (attachment.contentType.startsWith("image/") && fileUrl) {
    return <img src={fileUrl} alt={attachment.fileName} style={{ maxWidth: 240, borderRadius: 6 }} />;
  }
  if (attachment.contentType === "application/pdf" && fileUrl) {
    return (
      <a href={fileUrl} target="_blank" rel="noreferrer">
        PDF: {attachment.fileName}
      </a>
    );
  }
  return (
    <div>
      <strong>{attachment.fileName}</strong> ({Math.round(attachment.sizeBytes / 1024)} KB)
    </div>
  );
};
