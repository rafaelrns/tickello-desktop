import { ReactNode } from "react";

type Props = {
  sidebar: ReactNode;
  content: ReactNode;
  thread?: ReactNode;
};

export const AppShell = ({ sidebar, content, thread }: Props) => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 320px", height: "100vh" }}>
      <aside style={{ borderRight: "1px solid #ddd", overflow: "auto" }}>{sidebar}</aside>
      <main style={{ display: "flex", flexDirection: "column" }}>{content}</main>
      <section style={{ borderLeft: "1px solid #ddd", overflow: "auto" }}>{thread}</section>
    </div>
  );
};
