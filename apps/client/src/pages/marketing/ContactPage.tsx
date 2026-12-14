import { useRef, useState, type FormEvent } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Card,
  FieldError,
  Input,
  Label,
  Spinner,
  TextArea,
  TextField,
} from "@heroui/react";
import { trpcClient } from "../../lib/trpc";
import {
  trackCloseConvertLead,
  trackGenerateLead,
  trackQualifyLead,
} from "../../lib/analytics";
import { LetterIcon, SendIcon } from "../landing/_LandingIcons";
import { isEmail, isWorkEmail } from "./emailValidation";
import {
  bookingUrl,
  contactEmail,
  isBookingUrlPlaceholder,
  isContactEmailPlaceholder,
  officeAddress,
  phoneNumber,
} from "./marketingConfig";
import { ContactEmailLink } from "./MarketingPageKit";
import { usePageTitle } from "./usePageTitle";

interface InquiryFormState {
  name: string;
  email: string;
  company: string;
  message: string;
}

const EMPTY_FORM: InquiryFormState = {
  name: "",
  email: "",
  company: "",
  message: "",
};

type TopicId = "sales" | "demo" | "support" | "privacy" | "general";

/** Enquiry-type routing: sales/demo keep the queue qualified, the rest stay open. */
const TOPICS: { id: TopicId; needsWorkEmail: boolean }[] = [
  { id: "sales", needsWorkEmail: true },
  { id: "demo", needsWorkEmail: true },
  { id: "support", needsWorkEmail: false },
  { id: "privacy", needsWorkEmail: false },
  { id: "general", needsWorkEmail: false },
];

function ContactPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });

  usePageTitle(t("landing.pages.contact.meta.title"), {
    description: t("landing.pages.contact.meta.description"),
  });

  const [form, setForm] = useState<InquiryFormState>(EMPTY_FORM);
  const [topic, setTopic] = useState<TopicId>("sales");
  const submittedTopicRef = useRef<TopicId>("sales");
  const topicNeedsWorkEmail =
    TOPICS.find((item) => item.id === topic)?.needsWorkEmail ?? false;

  const submitMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      email: string;
      company?: string;
      message: string;
    }) => trpcClient.landing.submitContact.mutate(payload),
    onSuccess: () => {
      const submittedTopic = submittedTopicRef.current;
      trackGenerateLead({
        formId: "contact_form",
        leadType: "contact_enquiry",
        topic: submittedTopic,
      });
      if (TOPICS.find((item) => item.id === submittedTopic)?.needsWorkEmail) {
        trackQualifyLead({
          formId: "contact_form",
          reason: "work_email",
          topic: submittedTopic,
        });
      }
    },
  });

  const nameError = !form.name.trim()
    ? t("landing.pages.contact.error.nameRequired")
    : form.name.trim().length > 100
      ? t("landing.pages.contact.error.nameMax")
      : undefined;
  const emailError = !form.email.trim()
    ? t("landing.pages.contact.error.emailRequired")
    : !isEmail(form.email)
      ? t("landing.pages.contact.error.emailInvalid")
      : topicNeedsWorkEmail && !isWorkEmail(form.email)
        ? t("landing.pages.contact.error.emailWork")
        : form.email.length > 255
          ? t("landing.pages.contact.error.emailMax")
          : undefined;
  const companyError =
    form.company.trim().length > 100
      ? t("landing.pages.contact.error.companyMax")
      : undefined;
  const messageError = !form.message.trim()
    ? t("landing.pages.contact.error.messageRequired")
    : form.message.trim().length > 5000
      ? t("landing.pages.contact.error.messageMax")
      : undefined;
  const hasErrors = Boolean(
    nameError || emailError || companyError || messageError,
  );

  const update = (key: keyof InquiryFormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasErrors || submitMutation.isPending) return;
    submittedTopicRef.current = topic;
    submitMutation.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim() || undefined,
      message: `[${topic}] ${form.message.trim()}`,
    });
  };

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-contact" })}>
      <section className="border-b border-border bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              {t("landing.pages.contact.hero.eyebrow")}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground lg:text-4xl">
              {t("landing.pages.contact.hero.title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {t("landing.pages.contact.hero.lead")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {t("landing.pages.contact.response")}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:px-10">
          <Card className="border border-border shadow-sm">
            <Card.Header>
              <Card.Title className="text-lg font-semibold text-foreground">
                {t("landing.pages.contact.form.title")}
              </Card.Title>
              <Card.Description className="text-sm text-muted">
                {t("landing.pages.contact.form.description")}
              </Card.Description>
            </Card.Header>
            <Card.Content>
              {submitMutation.isSuccess && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-start gap-3 rounded-xl bg-success/10 p-5"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {t("landing.pages.contact.success.title")}
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {t("landing.pages.contact.success.body")}{" "}
                    <ContactEmailLink sentenceStart />.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onPress={() => {
                      setForm(EMPTY_FORM);
                      submitMutation.reset();
                    }}
                  >
                    {t("landing.pages.contact.success.another")}
                  </Button>
                </div>
              )}

              {submitMutation.isError && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-5 rounded-xl bg-danger/10 p-4"
                >
                  <p className="text-sm leading-relaxed text-foreground">
                    {t("landing.pages.contact.error.body")} <ContactEmailLink />
                    .
                  </p>
                </div>
              )}

              {!submitMutation.isSuccess && (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <fieldset>
                    <legend className="text-sm font-semibold text-foreground">
                      {t("landing.pages.contact.topic.label")}
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {TOPICS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={topic === item.id}
                          onClick={() => setTopic(item.id)}
                          className={`min-h-11 rounded-full border px-3.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none lg:min-h-9 ${
                            topic === item.id
                              ? "border-accent bg-accent/10 font-medium text-accent"
                              : "border-border text-muted hover:text-foreground"
                          }`}
                        >
                          {t(`landing.pages.contact.topic.${item.id}`)}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {t(`landing.pages.contact.topic.hint.${topic}`)}
                    </p>
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField isRequired isInvalid={Boolean(nameError)}>
                      <Label>{t("landing.pages.contact.field.name")}</Label>
                      <Input
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder={t(
                          "landing.pages.contact.field.namePlaceholder",
                        )}
                        autoComplete="name"
                      />
                      {nameError && <FieldError>{nameError}</FieldError>}
                    </TextField>
                    <TextField isRequired isInvalid={Boolean(emailError)}>
                      <Label>{t("landing.pages.contact.field.email")}</Label>
                      <Input
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder={t(
                          "landing.pages.contact.field.emailPlaceholder",
                        )}
                        autoComplete="email"
                      />
                      {emailError && <FieldError>{emailError}</FieldError>}
                    </TextField>
                  </div>

                  <TextField isInvalid={Boolean(companyError)}>
                    <Label>{t("landing.pages.contact.field.company")}</Label>
                    <Input
                      value={form.company}
                      onChange={(e) => update("company", e.target.value)}
                      placeholder={t(
                        "landing.pages.contact.field.companyPlaceholder",
                      )}
                      autoComplete="organization"
                    />
                    {companyError && <FieldError>{companyError}</FieldError>}
                  </TextField>

                  <TextField isRequired isInvalid={Boolean(messageError)}>
                    <Label>{t("landing.pages.contact.field.message")}</Label>
                    <TextArea
                      fullWidth
                      rows={5}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder={t(
                        "landing.pages.contact.field.messagePlaceholder",
                      )}
                    />
                    {messageError && <FieldError>{messageError}</FieldError>}
                  </TextField>

                  <Button
                    type="submit"
                    variant="primary"
                    isDisabled={submitMutation.isPending}
                    isPending={submitMutation.isPending}
                  >
                    {({ isPending }) => (
                      <>
                        {isPending ? (
                          <Spinner color="current" size="sm" />
                        ) : (
                          <SendIcon className="size-4" />
                        )}
                        {isPending
                          ? t("landing.pages.contact.submit.pending")
                          : t("landing.pages.contact.submit")}
                      </>
                    )}
                  </Button>
                </form>
              )}
            </Card.Content>
          </Card>

          <div className="space-y-4">
            <Card className="border border-border shadow-sm">
              <Card.Header>
                <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <LetterIcon className="size-5" />
                </div>
                <Card.Title className="text-base font-semibold text-foreground">
                  {t("landing.pages.contact.sidebar.emailTitle")}
                </Card.Title>
              </Card.Header>
              <Card.Content>
                {isContactEmailPlaceholder ? (
                  <p className="text-sm leading-relaxed text-muted">
                    {t("landing.pages.common.emailOnRequest")}
                  </p>
                ) : (
                  <>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-sm font-medium text-accent hover:underline"
                    >
                      {contactEmail}
                    </a>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t("landing.pages.contact.sidebar.emailBody")}
                    </p>
                  </>
                )}
              </Card.Content>
            </Card>

            <Card className="border border-border shadow-sm">
              <Card.Header>
                <Card.Title className="text-base font-semibold text-foreground">
                  {t("landing.pages.contact.sidebar.bookingTitle")}
                </Card.Title>
              </Card.Header>
              <Card.Content>
                {isBookingUrlPlaceholder ? (
                  <>
                    <p className="text-sm leading-relaxed text-muted">
                      {t("landing.pages.common.calendarOnRequest")}{" "}
                      <Link
                        to="/contact"
                        className="font-medium text-accent hover:underline"
                      >
                        {t("landing.pages.common.askForTime")}
                      </Link>
                      .
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t("landing.pages.contact.sidebar.bookingBody")}
                    </p>
                  </>
                ) : (
                  <>
                    <a
                      href={bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (submitMutation.isSuccess) {
                          trackCloseConvertLead({
                            formId: "contact_form",
                            conversionType: "booking_link",
                            topic: submittedTopicRef.current,
                          });
                        }
                      }}
                      className="break-all text-sm font-medium text-accent hover:underline"
                    >
                      {t("landing.pages.contact.sidebar.bookingLink")}
                    </a>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t("landing.pages.contact.sidebar.bookingBody")}
                    </p>
                  </>
                )}
              </Card.Content>
            </Card>

            <Card className="border border-border shadow-sm">
              <Card.Header>
                <Card.Title className="text-base font-semibold text-foreground">
                  {t("landing.pages.contact.alternatives.title")}
                </Card.Title>
              </Card.Header>
              <Card.Content>
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                      {t("landing.pages.contact.alternatives.phone")}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-foreground">
                      {phoneNumber ? (
                        <a
                          href={`tel:${phoneNumber}`}
                          className="font-medium text-accent hover:underline"
                        >
                          {phoneNumber}
                        </a>
                      ) : isBookingUrlPlaceholder ? (
                        t("landing.pages.contact.alternatives.phoneFallback")
                      ) : (
                        <a
                          href={bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-accent hover:underline"
                        >
                          {t(
                            "landing.pages.contact.alternatives.phoneFallback",
                          )}
                        </a>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                      {t("landing.pages.contact.alternatives.office")}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-foreground">
                      {officeAddress ??
                        t("landing.pages.contact.alternatives.officeFallback")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
                      {t("landing.pages.contact.alternatives.email")}
                    </dt>
                    <dd className="mt-1">
                      {isContactEmailPlaceholder ? (
                        t("landing.pages.common.emailOnRequest")
                      ) : (
                        <a
                          href={`mailto:${contactEmail}`}
                          className="font-medium text-accent hover:underline"
                        >
                          {contactEmail}
                        </a>
                      )}
                    </dd>
                  </div>
                </dl>
              </Card.Content>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
