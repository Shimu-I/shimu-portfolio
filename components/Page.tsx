export default function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="page active">
      <div className="container simple">{children}</div>
    </div>
  );
}
