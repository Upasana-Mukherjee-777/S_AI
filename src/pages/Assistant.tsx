import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Bot, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";
import { loadProfile, saveProfile } from "@/lib/options";
import type { CitizenProfile } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Assistant() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CitizenProfile | null>(() => loadProfile());

  const handleOpenResults = () => {
    if (!profile) return;
    saveProfile(profile);
    navigate("/results");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-800">
            <Bot className="h-3.5 w-3.5" aria-hidden />
            Conversational Advisor
          </span>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-slate-900">
            Sahayak AI Assistant
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
            Tell the assistant about yourself in plain English — your state, age, occupation, or
            the support you need — and get instant, explainable matches from the welfare scheme catalogue.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AssistantPanel variant="page" onProfileChange={setProfile} />
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-teal-600" aria-hidden />
              <h2 className="font-heading text-base font-bold text-slate-900">
                Detected Citizen Profile
              </h2>
            </div>
            {profile ? (
              <div className="mt-3 space-y-2 text-sm text-slate-700" data-testid="assistant-sidebar-profile">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2">
                    <span className="block text-slate-500">State</span>
                    <span className="font-semibold text-slate-900">{profile.state}</span>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2">
                    <span className="block text-slate-500">Age</span>
                    <span className="font-semibold text-slate-900">{profile.age}</span>
                  </div>
                  {profile.gender && (
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-slate-500">Gender</span>
                      <span className="font-semibold text-slate-900">{profile.gender}</span>
                    </div>
                  )}
                  {profile.occupation && (
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-slate-500">Occupation</span>
                      <span className="font-semibold text-slate-900">{profile.occupation}</span>
                    </div>
                  )}
                  {profile.income_range && (
                    <div className="col-span-2 rounded-lg bg-slate-50 p-2">
                      <span className="block text-slate-500">Income Bracket</span>
                      <span className="font-semibold text-slate-900">{profile.income_range}</span>
                    </div>
                  )}
                </div>

                {profile.support_types.length > 0 && (
                  <div className="pt-1">
                    <span className="block text-xs font-medium text-slate-500">Support Needs</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {profile.support_types.map((st) => (
                        <Badge key={st} variant="secondary" className="text-[11px]">
                          {st}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  type="button"
                  onClick={handleOpenResults}
                  className="mt-3 w-full gap-2 bg-teal-600 text-white hover:bg-teal-500"
                >
                  Open Full Ranked Results
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                As you chat with the assistant, your state, age, occupation, and needs are detected
                automatically so you can jump straight to a full ranked list.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-600" aria-hidden />
              <h2 className="font-heading text-base font-bold text-slate-900">What you can ask</h2>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <li>• Describe your profile: &ldquo;I am a 24-year-old SC entrepreneur in Maharashtra seeking business loans.&rdquo;</li>
              <li>• Ask about scheme rules: &ldquo;What documents are required for PM Kisan?&rdquo;</li>
              <li>• Compare options: &ldquo;Show central and state healthcare schemes for rural families.&rdquo;</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-900">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden />
              Privacy Guarantee
            </div>
            <p className="mt-1">
              Never enter Aadhaar numbers, bank account details, or phone numbers. Recommendations
              are preliminary — always verify on official government portals.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
