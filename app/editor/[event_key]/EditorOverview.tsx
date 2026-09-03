"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EditorSection } from "./EditorLayout";
import { ArrowRightIcon } from "lucide-react";
import { SectionVisibilityDialog, VisibilityType } from "./SectionVisibilityDialog";
import { usePreviewDraft } from "./PreviewDraftContext";
import { useSaveEventSection } from "../../../hooks/useEvents";
import { CircularPercentage } from "../../../components/ui/CircularPercentage";

type SectionItem = {
  id: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  visibilityCheck: boolean;
  visibilityLabel?: "Visible" | "Hidden" | "Protected";
  visibilityIcon?: React.ReactNode;
  visibility?: "visible" | "hidden" | "protected";
};

type Props = {
  activeTab: string;
  currentSections: readonly SectionItem[];
  onSelect: (section: EditorSection) => void;
  onStartGuided: () => void;
  scrollTop: number;
  onScrollChange: (value: number) => void;
  eventKey: string;
};

export default function EditorOverview({
  activeTab,
  currentSections = [],
  onSelect,
  onStartGuided,
  scrollTop,
  onScrollChange,
  eventKey,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<EditorSection | null>(null);
  const [visibilityDialogOpen, setVisibilityDialogOpen] = useState(false);
  const { draft, refreshEvent, completion } = usePreviewDraft();

  const settings = draft?.settings ?? {};
  const eventId = draft?.invite?.id;
  const mutation = useSaveEventSection(eventKey, eventId);
  const pageCompletion = useMemo(() => {
    const values = currentSections.map((section) => completion[section.id]?.percentage ?? 0);

    if (!values.length) return 0;

    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
  }, [completion, currentSections]);

  console.log("currentSections", currentSections);

  // ⚡ OPTIMIZED INTERACTION HANDLER: Capture current position right before switching views
  const handleCardSelect = (id: EditorSection) => {
    if (scrollRef.current) {
      onScrollChange(scrollRef.current.scrollTop);
    }
    onSelect(id);
  };

  const handleVisibilityClick = (section: EditorSection) => {
    if (scrollRef.current) {
      onScrollChange(scrollRef.current.scrollTop);
    }
    setActiveSection(section);
    setVisibilityDialogOpen(true);
  };

  async function handleSaveSuccess() {
    await refreshEvent(eventKey);
  }

  /**
   * currentSections is the single source of truth for the
   * currently selected tab and its dynamic metadata.
   */
  const activeSectionData = currentSections.find((section) => section.id === activeSection);
  const currentVisibility = Array.isArray(settings.section_visibility) ? settings.section_visibility : [];
  const getSectionVisibility = (id: string) => currentVisibility.find((item: any) => item.id === id);

  const handleVisibilitySave = (data: { id: string; title: string; visibility: VisibilityType; password?: string; hint?: string }) => {
    const updatedVisibility = [
      ...currentVisibility.filter((item: any) => item.id !== data.id),
      {
        id: data.id,
        visibility: data.visibility,
        ...(data.visibility === "protected" ? { password: data.password ?? "", hint: data.hint ?? "" } : {}),
      },
    ];

    mutation.mutate(
      {
        path: "settings",
        stage: "settings",
        data: { section_visibility: updatedVisibility },
      },
      {
        onSuccess: async () => {
          setVisibilityDialogOpen(false);
          await handleSaveSuccess();
        },
      },
    );
  };

  useEffect(() => {
    if (scrollRef.current && scrollTop > 0) {
      scrollRef.current.scrollTop = scrollTop;
    }
  }, [scrollTop]);

  return (
    <div className="flex h-auto flex-col overflow-x-auto p-5 px-4 md:h-full md:pr-0 md:pb-0 md:pl-6 [&::-webkit-scrollbar]:h-[0px] [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar-thumb]:rounded-md [&::-webkit-scrollbar-thumb]:bg-[#c1c1c1] [&::-webkit-scrollbar-track]:rounded-md [&::-webkit-scrollbar-track]:bg-[#78909C]">
      <div className="mb-5 hidden pr-6 md:block">
        <h2 className="text-[0.95rem] font-bold tracking-tight text-zinc-900 capitalize">{activeTab}</h2>
        <p className="text-[0.7rem] leading-relaxed tracking-wide">
          Everything you need to build, customize, and maintain a beautiful digital invitation.
        </p>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-medium text-slate-500">Completion</span>
              <span className="text-[10px] font-semibold text-slate-700">{pageCompletion}% completed</span>
            </div>
            <div className="h-0.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-700 font-medium transition-[width] duration-500"
                style={{ width: `${pageCompletion}%` }}
              />
            </div>
          </div>
          {/* <button
            type="button"
            onClick={onStartGuided}
            disabled={!currentSections.length}
            className="shrink-0 rounded-md bg-slate-900 px-3 py-2 text-[10px] font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start Setup
          </button> */}
        </div>
      </div>
      <div
        ref={scrollRef}
        className="h-auto space-y-1 overflow-y-auto md:space-y-1 md:pr-6 md:pb-5 [&::-webkit-scrollbar]:h-[0px] [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar-thumb]:rounded-md [&::-webkit-scrollbar-thumb]:bg-[#c1c1c1] [&::-webkit-scrollbar-track]:rounded-md [&::-webkit-scrollbar-track]:bg-[#78909C]"
      >
        {activeTab === "preview" ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 p-6 text-center text-sm text-zinc-400">
            <p>Opening live interactive preview overlay...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {currentSections.map((section) => (
              <EditorCard
                key={section.id}
                title={section.title}
                desc={section.desc}
                icon={section.icon}
                iconBg={section.iconBg}
                iconColor={section.iconColor}
                visibility={section.visibility}
                visibilityLabel={section.visibilityLabel}
                visibilityIcon={section.visibilityIcon}
                visibilityCheck={section.visibilityCheck}
                completion={completion[section.id]?.percentage ?? 0}
                onClick={() => handleCardSelect(section.id as EditorSection)}
                onVisibilityClick={() => handleVisibilityClick(section.id as EditorSection)}
              />
            ))}
          </div>
        )}
      </div>
      <SectionVisibilityDialog
        key={activeSection}
        open={visibilityDialogOpen}
        onOpenChange={setVisibilityDialogOpen}
        sectionId={activeSection ?? ""}
        sectionTitle={activeSectionData?.title ?? ""}
        value={getSectionVisibility(activeSection ?? "")?.visibility ?? "visible"}
        password={getSectionVisibility(activeSection ?? "")?.password ?? ""}
        hint={getSectionVisibility(activeSection ?? "")?.hint ?? ""}
        onSave={handleVisibilitySave}
      />
    </div>
  );
}

function EditorCard({
  title,
  desc,
  icon,
  onClick,
  iconBg,
  iconColor,
  visibility,
  visibilityLabel,
  visibilityIcon,
  visibilityCheck,
  onVisibilityClick,
  completion,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  onClick: () => void;
  iconBg: string;
  iconColor: string;
  visibility?: "visible" | "hidden" | "protected";
  visibilityLabel?: "Visible" | "Hidden" | "Protected";
  visibilityIcon?: React.ReactNode;
  visibilityCheck: boolean;
  completion: number;
  onVisibilityClick?: () => void;
}) {
  const showVisibility = visibilityCheck;

  const fallbackVisibilityIcon =
    visibility === "hidden" ? (
      <>
        {/* <EyeOff size={14} strokeWidth={0.8} /> */}
        Hidden
      </>
    ) : visibility === "protected" ? (
      <>{/* <Lock size={14} strokeWidth={0.8} /> Protected */}</>
    ) : (
      <>{/* <Eye size={14} strokeWidth={0.8} /> Visible */}</>
    );

  const visibilityButtonClass =
    visibility === "hidden"
      ? "bg-slate-100 text-slate-500 hover:bg-slate-200"
      : visibility === "protected"
        ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100";
  return (
    <div
      onClick={onClick}
      className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-100 bg-[#f5f7fa] p-2 transition-all duration-200 hover:border-[#000000]/10 md:rounded-xl md:p-3"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <h3 className="truncate text-[0.70rem] font-medium text-zinc-800">{title}</h3>
            <ArrowRightIcon size={12} className="shrink-0 text-zinc-950" strokeWidth={1.5} />
          </div>
          <div className="flex shrink-0 items-center justify-center rounded-sm border border-zinc-100/50 py-3 text-zinc-500">{icon}</div>
          {/* <p className="truncate text-[0.7rem] text-zinc-400">{desc}</p> */}
          <div className="flex items-center justify-between gap-2">
            <CircularPercentage percentage={completion} />
            {showVisibility && (
              <button
                type="button"
                title={visibilityLabel ? `Visibility: ${visibilityLabel}` : "Visibility"}
                aria-label={visibilityLabel ? `Visibility: ${visibilityLabel}` : "Visibility"}
                onClick={(e) => {
                  e.stopPropagation();
                  onVisibilityClick?.();
                }}
                className={`hidden shrink-0 cursor-pointer items-center justify-center rounded-[4px] px-2 py-1 transition sm:flex ${visibilityButtonClass} gap-1 text-[10px]`}
              >
                {visibilityIcon ?? fallbackVisibilityIcon}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
