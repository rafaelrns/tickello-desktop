export const STickUploadProgress = ({ progress }: { progress: number }) => {
  return (
    <div style={{ marginTop: 6 }}>
      <small>Upload: {Math.round(progress)}%</small>
      <div style={{ height: 4, background: "#eee", borderRadius: 4 }}>
        <div style={{ width: `${progress}%`, height: 4, background: "#2d7", borderRadius: 4 }} />
      </div>
    </div>
  );
};
