import Page from "@/components/Page";
export default function CV() {
  const url = process.env.NEXT_PUBLIC_CV_URL;
  if (!url)
    return (
      <Page>
        <h1>CV</h1>
        <p>The CV has not been uploaded yet.</p>
      </Page>
    );
  return (
    <Page>
      <h1>CV</h1>
      <a href={url} target="_blank" rel="noreferrer">
        Open CV in a new tab
      </a>
      <iframe
        title="CV"
        src={`https://docs.google.com/gview?embedded=1&url=${encodeURIComponent(url)}`}
      />
    </Page>
  );
}
