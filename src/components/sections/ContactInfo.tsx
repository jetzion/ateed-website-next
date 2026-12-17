interface ContactItem {
  fields: {
    contactLabel?: string;
    contactValue?: string;
  };
  sys: {
    id: string;
  };
}

interface ContactInfoProps {
  data: ContactItem[];
}

function isPhone(label = "") {
  const l = label.toLowerCase();
  return l.includes("call") || l.includes("phone");
}

/** Display text and link for one contact entry (phone gets +1, email gets mailto). */
function contactLink(label?: string, value = "") {
  if (isPhone(label)) {
    const text = value.startsWith("+") ? value : `+1 ${value}`;
    const digits = value.replace(/\D/g, "");
    return { text, href: `tel:${digits.length === 10 ? "+1" : "+"}${digits}` };
  }
  if (value.includes("@"))
    return { text: value, href: `mailto:${value}`, newTab: true };
  return { text: value, href: undefined };
}

/** Call Us / Email Us boxes from Contentful, shown in the Contact hero. */
export function ContactInfo({ data }: ContactInfoProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {data.map((contact) => {
        const { text, href, newTab } = contactLink(
          contact.fields?.contactLabel,
          contact.fields?.contactValue,
        );
        const Tag = href ? "a" : "div";
        return (
          <Tag
            key={contact.sys.id}
            href={href}
            {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
            className="block rounded-xl px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-accent"
            style={{
              background: "rgba(255,255,255,0.6)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1px solid rgba(59,141,214,0.08)",
              boxShadow: "0 2px 12px rgba(30,80,160,0.04)",
            }}
          >
            <p className="text-[10px] font-semibold text-text-secondary uppercase tracking-[0.2em] mb-2">
              {contact.fields?.contactLabel}
            </p>
            <p className="font-serif text-lg text-text-primary">{text}</p>
          </Tag>
        );
      })}
    </div>
  );
}
