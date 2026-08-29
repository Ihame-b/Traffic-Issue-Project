import { ReportForm } from "@/components/ReportForm";

export default function NewReportPage() {
  return (
    <div className="max-w-2xl">
      <p className="stamp text-xs text-gold">Confidential filing</p>
      <h1 className="serif mt-2 text-4xl text-navy">Report a traffic issue</h1>
      <p className="mt-3 text-muted">
        Your docket is visible only to verified officers and district command.
      </p>
      <div className="panel mt-8 p-6">
        <ReportForm />
      </div>
    </div>
  );
}
