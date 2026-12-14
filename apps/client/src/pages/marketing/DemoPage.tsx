import { useState, type FormEvent } from "react";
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
import { ClockIcon, SendIcon } from "../landing/_LandingIcons";
import { isEmail, isWorkEmail } from "./emailValidation";
import { CtaBand, PageHero } from "./MarketingPageKit";
import { bookingUrl, isBookingUrlPlaceholder } from "./marketingConfig";
import { usePageTitle } from "./usePageTitle";

/**
 * Demo booking page (report §5B): minimal fields, calendar link, next step
 * stated. Work-email validation keeps the queue qualified without adding
 * fields; the request reuses the public contact mutation (no new endpoint).
 */

interface DemoFormState {
  name: string;
  email: string;
  company: string;
  message: string;
}

const EMPTY_FORM: DemoFormState = {
  name: "",
  email: "",
  company: "",
  message: "",
};

function DemoPage() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const [form, setForm] = useState<DemoFormState>(EMPTY_FORM);

  usePageTitle(t("landing.pages.demo.meta.title"), {
    description: t("landing.pages.demo.meta.description"),
  });

  const submitMutation = useMutation({
    mutationFn: (payload: {
      name: string;
      email: string;
      company?: string;
      message: string;
    }) => trpcClient.landing.submitContact.mutate(payload),
    onSuccess: () => {
      trackGenerateLead({ formId: "demo_form", leadType: "demo_request" });
      trackQualifyLead({ formId: "demo_form", reason: "work_email" });
    },
  });

  const nameError = !form.name.trim()
    ? t("landing.pages.demo.error.name")
    : form.name.trim().length > 100
      ? t("landing.pages.demo.error.nameMax")
      : undefined;
  const emailError = !form.email.trim()
    ? t("landing.pages.demo.error.email")
    : !isEmail(form.email)
      ? t("landing.pages.demo.error.emailInvalid")
      : !isWorkEmail(form.email)
        ? t("landing.pages.demo.error.emailWork")
        : form.email.length > 255
          ? t("landing.pages.demo.error.emailMax")
          : undefined;
  const companyError = !form.company.trim()
    ? t("landing.pages.demo.error.company")
    : form.company.trim().length > 100
      ? t("landing.pages.demo.error.companyMax")
      : undefined;
  const messageError =
    form.message.trim().length > 5000
      ? t("landing.pages.demo.error.messageMax")
      : undefined;
  const hasErrors = Boolean(
    nameError || emailError || companyError || messageError,
  );

  const update = (key: keyof DemoFormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasErrors || submitMutation.isPending) return;
    submitMutation.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      message: form.message.trim()
        ? `[Demo request] ${form.message.trim()}`
        : "[Demo request] No extra context provided.",
    });
  };

  return (
    <div data-ai-context={JSON.stringify({ section: "marketing-demo" })}>
      <PageHero
        eyebrowKey="landing.pages.demo.hero.eyebrow"
        titleKey="landing.pages.demo.hero.title"
        leadKey="landing.pages.demo.hero.lead"
      />

      <section className="bg-background py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:px-10">
          <Card className="border border-border shadow-sm">
            <Card.Header>
              <Card.Title className="text-lg font-semibold text-foreground">
                {t("landing.pages.demo.form.title")}
              </Card.Title>
              <Card.Description className="text-sm text-muted">
                {t("landing.pages.demo.form.description")}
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
                    {t("landing.pages.demo.success.title")}
                  </p>
                  <p className="text-sm leading-relaxed text-muted">
                    {isBookingUrlPlaceholder
                      ? t("landing.pages.demo.success.bodyNoCalendar")
                      : t("landing.pages.demo.success.body")}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    {isBookingUrlPlaceholder ? (
                      <Link
                        to="/contact"
                        className="text-sm font-medium text-accent hover:underline"
                      >
                        {t("landing.pages.common.askForTime")}
                      </Link>
                    ) : (
                      <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackCloseConvertLead({
                            formId: "demo_form",
                            conversionType: "booking_link",
                          })
                        }
                        className="text-sm font-medium text-accent hover:underline"
                      >
                        {t("landing.pages.demo.calendar.link")}
                      </a>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onPress={() => {
                        setForm(EMPTY_FORM);
                        submitMutation.reset();
                      }}
                    >
                      {t("landing.pages.demo.success.another")}
                    </Button>
                  </div>
                </div>
              )}

              {submitMutation.isError && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-5 rounded-xl bg-danger/10 p-4"
                >
                  <p className="text-sm leading-relaxed text-foreground">
                    {t("landing.pages.demo.error.submit")}
                  </p>
                </div>
              )}

              {!submitMutation.isSuccess && (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField isRequired isInvalid={Boolean(nameError)}>
                      <Label>{t("landing.pages.demo.field.name")}</Label>
                      <Input
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder={t(
                          "landing.pages.demo.field.namePlaceholder",
                        )}
                        autoComplete="name"
                      />
                      {nameError && <FieldError>{nameError}</FieldError>}
                    </TextField>
                    <TextField isRequired isInvalid={Boolean(emailError)}>
                      <Label>{t("landing.pages.demo.field.email")}</Label>
                      <Input
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder={t(
                          "landing.pages.demo.field.emailPlaceholder",
                        )}
                        autoComplete="email"
                      />
                      {emailError && <FieldError>{emailError}</FieldError>}
                    </TextField>
                  </div>

                  <TextField isRequired isInvalid={Boolean(companyError)}>
                    <Label>{t("landing.pages.demo.field.company")}</Label>
                    <Input
                      value={form.company}
                      onChange={(e) => update("company", e.target.value)}
                      placeholder={t(
                        "landing.pages.demo.field.companyPlaceholder",
                      )}
                      autoComplete="organization"
                    />
                    {companyError && <FieldError>{companyError}</FieldError>}
                  </TextField>

                  <TextField isInvalid={Boolean(messageError)}>
                    <Label>{t("landing.pages.demo.field.message")}</Label>
                    <TextArea
                      fullWidth
                      rows={4}
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder={t(
                        "landing.pages.demo.field.messagePlaceholder",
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
                          ? t("landing.pages.demo.submit.pending")
                          : t("landing.pages.demo.submit")}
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
                  <ClockIcon className="size-5" />
                </div>
                <Card.Title className="text-base font-semibold text-foreground">
                  {t("landing.pages.demo.calendar.title")}
                </Card.Title>
              </Card.Header>
              <Card.Content>
                {isBookingUrlPlaceholder ? (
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
                ) : (
                  <a
                    href={bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (submitMutation.isSuccess) {
                        trackCloseConvertLead({
                          formId: "demo_form",
                          conversionType: "booking_link",
                        });
                      }
                    }}
                    className="break-all text-sm font-medium text-accent hover:underline"
                  >
                    {t("landing.pages.demo.calendar.link")}
                  </a>
                )}
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t("landing.pages.demo.calendar.body")}
                </p>
              </Card.Content>
            </Card>

            <Card className="border border-border shadow-sm">
              <Card.Header>
                <Card.Title className="text-base font-semibold text-foreground">
                  {t("landing.pages.demo.next.title")}
                </Card.Title>
              </Card.Header>
              <Card.Content>
                <ol className="space-y-3">
                  {[1, 2, 3].map((step) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent tabular-nums">
                        {step}
                      </span>
                      <span className="text-sm leading-relaxed text-muted">
                        {t(`landing.pages.demo.next.${step}`)}
                      </span>
                    </li>
                  ))}
                </ol>
              </Card.Content>
            </Card>
          </div>
        </div>
      </section>

      <CtaBand
        titleKey="landing.pages.demo.fallback.title"
        bodyKey="landing.pages.demo.fallback.body"
      />
    </div>
  );
}

export default DemoPage;
