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
import React, { useState } from "react";

type SectionItem = DynamicSection;

export type EditorEntryMode = "direct" | "next";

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

export type EditorNavigationProps = {
  isLastSection?: boolean;
  entryMode?: EditorEntryMode;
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
  /*
   * "direct"
   * = user opened a section from the overview.
   *
   * "next"
   * = user is moving through the guided setup flow.
   *
   * Announcement is the entry point for the guided flow.
   */
  const [entryMode, setEntryMode] = useState<EditorEntryMode>("direct");
  const getCurrentIndex = (currentSection: EditorSection) => {
    return currentSections.findIndex((section) => section.id === currentSection);
  };

  const isLastSection = (currentSection: EditorSection) => {
    const currentIndex = getCurrentIndex(currentSection);

    return currentIndex !== -1 && currentIndex === currentSections.length - 1;
  };

  const getPrevSection = (currentSection: EditorSection): EditorSection => {
    const currentIndex = getCurrentIndex(currentSection);

    if (currentIndex <= 0) {
      return "overview";
    }

    return currentSections[currentIndex - 1]?.id ?? "overview";
  };

  const handlePrevSection = (currentSection: EditorSection) => {
    /*
     * Previous is part of the guided flow. Keep the user in guided mode
     * so the next save continues through the remaining sections.
     */
    setEntryMode("next");
    onSectionChange(getPrevSection(currentSection));
  };

  const getNextSection = (currentSection: EditorSection): EditorSection => {
    const currentIndex = getCurrentIndex(currentSection);

    if (currentIndex === -1) {
      return "overview";
    }

    const nextSection = currentSections[currentIndex + 1];

    /*
     * Last section.
     *
     * The editor itself will use the "Finish" label
     * and return to overview after a successful save.
     */
    if (!nextSection) {
      return "overview";
    }

    return nextSection.id;
  };

  const handleNextSection = (currentSection: EditorSection) => {
    /*
     * Direct edits are single-section edits:
     * Save -> Overview.
     *
     * Guided edits continue to the next section. The last section returns
     * to Overview through getNextSection().
     */
    if (entryMode === "direct") {
      onSectionChange("overview");
      return;
    }

    setEntryMode("next");
    onSectionChange(getNextSection(currentSection));
  };

  /*
   * User clicked a section card directly.
   * The first available section in each tab starts the guided flow:
   * Invitation -> Announcement
   * Design -> Color
   * Settings -> Privacy (or the first currently available section)
   *
   * This stays dynamic, so if sections are hidden/disabled the first
   * available section automatically becomes the guided entry point.
   */
  const handleDirectSectionSelect = (section: EditorSection) => {
    const firstSection = currentSections[0]?.id;
    setEntryMode(section === firstSection ? "next" : "direct");
    onSectionChange(section);
  };

  const onCancelSection = (currentSection: EditorSection) => {
    onHandleChangeBack(currentSection);
  };

  const currentIsLastSection = activeSection !== "overview" && isLastSection(activeSection);

  return (
    <>
      {activeSection === "overview" && (
        <EditorOverview
          activeTab={activeTab}
          currentSections={currentSections}
          onSelect={handleDirectSectionSelect}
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
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "schedule" && (
        <ScheduleEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("schedule")}
          onNext={() => handleNextSection("schedule")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "ourStory" && (
        <OurStoryEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("ourStory")}
          onNext={() => handleNextSection("ourStory")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "timeline" && (
        <TimelineEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("timeline")}
          onNext={() => handleNextSection("timeline")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "gallery" && (
        <GalleryEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("gallery")}
          onNext={() => handleNextSection("gallery")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "dressCode" && (
        <DressCodeEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("dressCode")}
          onNext={() => handleNextSection("dressCode")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "wishes" && (
        <WishesEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("wishes")}
          onNext={() => handleNextSection("wishes")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "rsvp" && (
        <RSVPEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("rsvp")}
          onNext={() => handleNextSection("rsvp")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "music" && (
        <MusicEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("music")}
          onNext={() => handleNextSection("music")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "color" && (
        <ColorEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onNext={() => handleNextSection("color")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "font" && (
        <FontEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("font")}
          onNext={() => handleNextSection("font")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "shape" && (
        <ShapeEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("shape")}
          onNext={() => handleNextSection("shape")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "motionSection" && (
        <MotionEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("motionSection")}
          onNext={() => handleNextSection("motionSection")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "privacy" && (
        <PrivacyEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("privacy")}
          onNext={() => handleNextSection("privacy")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "sharing" && (
        <SharingEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("sharing")}
          onNext={() => handleNextSection("sharing")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "print" && (
        <PrintEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("print")}
          onNext={() => handleNextSection("print")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}

      {activeSection === "settings" && (
        <SettingsEditor
          eventKey={eventKey}
          onCancel={() => onCancelSection("overview")}
          onPrev={() => handlePrevSection("settings")}
          onNext={() => handleNextSection("settings")}
          isLastSection={currentIsLastSection}
          entryMode={entryMode}
        />
      )}
    </>
  );
}
