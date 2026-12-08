import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { CitizenProfileForm } from "@/components/schemes/CitizenProfileForm";
import { useLanguage } from "@/lib/i18n";
import { saveProfile, loadProfile } from "@/lib/options";

export default function FindSchemes() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const existing = loadProfile();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          to="/"
          data-testid="find-back-link"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("findBackHome")}
        </Link>
        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-slate-900">
          {existing ? t("findTitleEdit") : t("findTitleNew")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          {t("findSubtitle")}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <CitizenProfileForm
          initial={existing}
          submitLabel={t("formSubmit")}
          onValid={(profile) => {
            // Editing clears the demo marker: this is now the visitor's own profile.
            saveProfile(profile, null);
            toast.success("Profile saved in this browser tab — computing recommendations.");
            navigate("/results");
          }}
        />
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        Want to try without entering your own details?{" "}
        <Link to="/demo-profiles" data-testid="find-demo-link" className="font-semibold text-teal-700 hover:underline">
          Use a demo profile
        </Link>
        .
      </p>
    </div>
  );
}
