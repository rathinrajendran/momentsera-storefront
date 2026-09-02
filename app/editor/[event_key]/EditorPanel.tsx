"use client";

import { DynamicSection, EditorSection } from "./EditorLayout";
import EditorOverview from "./EditorOverview";
import GalleryEditor from "./components/GalleryEditor";
import WishesEditor from "./components/WishesEditor";
import SettingsEditor from "./components/SettingsEditor";
import MusicEditor from "./components/MusicEditor";
import PrivacyEditor from "./components/PrivacyEditor";
import AnnouncementEditor from "./components/AnnouncementEditor";
import ScheduleEditor from "./components/ScheduleEditor";
import MotionEditor from "./components/MotionEditor";
import PrintEditor from "./components/PrintEditor";
import SharingEditor from "./components/SharingEditor";
import TimelineEditor from "./components/TimelineEditor";
import DressCodeEditor from "./components/DressCodeEditor";
import FontEditor from "./components/FontEditor";
import ColorEditor from "./components/ColorEditor";
import ShapeEditor from "./components/ShapeEditor";
import RSVPEditor from "./components/RSVPEditor";
import OurStoryEditor from "./components/OurStoryEditor";

type SectionItem = DynamicSection;

type EditorPanelProps = {
  activeSection: EditorSection;
  onSectionChange: (section: EditorSection) => void;
  onHandleChangeBack: (section: EditorSection) => void;
  eventKey: string;
  overviewScrollTop: number;
  onOverviewScrollChange: (value: number) => void;
  activeTab: string;
  currentSections: readonly SectionItem[];
};

export default function EditorPanel({
  eventKey,
  activeSection,
  onSectionChange,
  onHandleChangeBack,
  overviewScrollTop,
  onOverviewScrollChange,
  activeTab,
  currentSections,
}: EditorPanelProps) {
  const getPrevSection = (currentSection: EditorSection): EditorSection => {
    const currentIndex = currentSections.findIndex((section) => section.id === currentSection);

    if (currentIndex <= 0) {
      return "overview";
    }

    return currentSections[currentIndex - 1]?.id ?? "overview";
  };

  const handlePrevSection = (currentSection: EditorSection) => {
    onSectionChange(getPrevSection(currentSection));
  };

  const getNextSection = (currentSection: EditorSection): EditorSection => {
    const currentIndex = currentSections.findIndex((section) => section.id === currentSection);

    /**
     * If current section isn't present in the dynamic list,
     * safely return to overview.
     */
    if (currentIndex === -1) {
      return "overview";
    }

    const nextSection = currentSections[currentIndex + 1];

    /**
     * Last section → back to overview.
     */
    if (!nextSection) {
      return "overview";
    }

    return nextSection.id;
  };

  /**
   * ---------------------------------------------------------------
   * BACK / NEXT NAVIGATION
   * ---------------------------------------------------------------
   */
  const handleNextSection = (currentSection: EditorSection) => {
    onSectionChange(getNextSection(currentSection));
  };
  const onCancelSection = (currentSection: EditorSection) => {
    onHandleChangeBack(currentSection);
  };
  return (
    <>
      {activeSection === "overview" && (
        <EditorOverview
          activeTab={activeTab}
          currentSections={currentSections}
          onSelect={onSectionChange}
          scrollTop={overviewScrollTop}
          onScrollChange={onOverviewScrollChange}
          eventKey={eventKey}
        />
      )}

      {activeSection === "announcement" && (
        <AnnouncementEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onNext={() => handleNextSection("announcement")}
        />
      )}

      {activeSection === "schedule" && (
        <ScheduleEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("schedule")}
          onNext={() => handleNextSection("schedule")}
        />
      )}
      {activeSection === "ourStory" && (
        <OurStoryEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("ourStory")}
          onNext={() => handleNextSection("ourStory")}
        />
      )}
      {activeSection === "timeline" && (
        <TimelineEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("timeline")}
          onNext={() => handleNextSection("timeline")}
        />
      )}
      {activeSection === "gallery" && (
        <GalleryEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("gallery")}
          onNext={() => handleNextSection("gallery")}
        />
      )}
      {activeSection === "dressCode" && (
        <DressCodeEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("dressCode")}
          onNext={() => handleNextSection("dressCode")}
        />
      )}
      {activeSection === "wishes" && (
        <WishesEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("wishes")}
          onNext={() => handleNextSection("wishes")}
        />
      )}
      {activeSection === "rsvp" && (
        <RSVPEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("rsvp")}
          onNext={() => handleNextSection("rsvp")}
        />
      )}
      {activeSection === "music" && (
        <MusicEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("music")}
          onNext={() => handleNextSection("music")}
        />
      )}
      {activeSection === "color" && (
        <ColorEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("color")}
          onNext={() => handleNextSection("color")}
        />
      )}
      {activeSection === "font" && (
        <FontEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("font")}
          onNext={() => handleNextSection("font")}
        />
      )}
      {activeSection === "shape" && (
        <ShapeEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("shape")}
          onNext={() => handleNextSection("shape")}
        />
      )}
      {activeSection === "motionSection" && (
        <MotionEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("motionSection")}
          onNext={() => handleNextSection("motionSection")}
        />
      )}
      {activeSection === "privacy" && (
        <PrivacyEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("privacy")}
          onNext={() => handleNextSection("privacy")}
        />
      )}
      {activeSection === "sharing" && (
        <SharingEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("sharing")}
          onNext={() => handleNextSection("sharing")}
        />
      )}
      {activeSection === "print" && (
        <PrintEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("print")}
          onNext={() => handleNextSection("print")}
        />
      )}
      {activeSection === "settings" && (
        <SettingsEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("settings")}
          onNext={() => handleNextSection("settings")}
        />
      )}
    </>
  );
}
