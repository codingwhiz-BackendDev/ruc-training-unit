import { PROGRAMME_LABELS, type ProgrammeId } from "@/lib/portal/constants";

export type StudentPrerequisiteCertificate = {
  studentId: string;
  studentName: string;
  email: string | null;
  programmeId: ProgrammeId;
  previousProgrammeId: ProgrammeId;
  signedUrl: string | null;
};

type PrerequisiteCertificatesProps = {
  certificates: StudentPrerequisiteCertificate[];
};

export function PrerequisiteCertificates({
  certificates,
}: PrerequisiteCertificatesProps) {
  return (
    <section
      aria-labelledby="prerequisite-certificates-heading"
      className="space-y-4"
    >
      <div>
        <h2
          id="prerequisite-certificates-heading"
          className="text-2xl font-semibold"
        >
          Student prerequisite certificates
        </h2>
        <p className="text-sm text-muted-foreground">
          Private certificate images submitted during student registration.
        </p>
      </div>

      {certificates.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
          No prerequisite certificates have been submitted.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {certificates.map((certificate) => (
            <article
              key={`${certificate.studentId}-${certificate.programmeId}-${certificate.previousProgrammeId}`}
              className="rounded-xl border border-border bg-card p-4"
            >
              <h3 className="font-semibold">{certificate.studentName}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {certificate.email ?? "No email"}
              </p>
              <p className="mt-3 text-sm">
                {PROGRAMME_LABELS[certificate.programmeId]} application ·{" "}
                {PROGRAMME_LABELS[certificate.previousProgrammeId]} certificate
              </p>
              {certificate.signedUrl ? (
                <a
                  href={certificate.signedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  View certificate image
                </a>
              ) : (
                <p className="mt-3 text-sm text-destructive">
                  The certificate image is unavailable.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
