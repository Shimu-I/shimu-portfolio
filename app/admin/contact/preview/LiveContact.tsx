"use client";
import Contact from "@/components/Contact";
import { cleanContact, type Contact as Details, type Head } from "@/lib/site";
import { usePreviewDrag } from "../../usePreviewDrag";
import { useValues } from "../../useValues";

export default function LiveContact({
  contact,
  head,
}: {
  contact: Details;
  head: Head;
}) {
  const details = useValues(contact, cleanContact);
  usePreviewDrag("topics");
  return <Contact details={details} head={head} />;
}
