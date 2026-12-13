'use client';

import ClubFinderSection from '@/components/marketing/ClubFinderSection';
import ClubTypes from '@/components/marketing/ClubTypes';
import Finale from '@/components/marketing/Finale';
import HelpSection from '@/components/marketing/HelpSection';
import HeroScene from '@/components/marketing/HeroScene';
import MediaBreaks from '@/components/marketing/MediaBreaks';
import OutreachSection from '@/components/marketing/OutreachSection';
import RoadmapSketches from '@/components/marketing/RoadmapSketches';
import RolePicker from '@/components/marketing/RolePicker';
import SupportedAssociations from '@/components/marketing/SupportedAssociations';
import ToolQuiz from '@/components/marketing/ToolQuiz';
import DeviceShowcase from '@/components/marketing/DeviceShowcase';
import TrustSection from '@/components/marketing/TrustSection';
import WhyTeaser from '@/components/marketing/WhyTeaser';
import WeekStage from '@/components/marketing/WeekStage';

/**
 * Marketing homepage. Chapter order is the story (see README "Marketing homepage"): hero stage -> five places (old tools
 * next to what replaces them) -> a week in the club -> role figures -> club types -> clubs on MyVerein -> help & guides (docs portal) -> outreach
 * (club page, enquiries, sponsors, federation report) -> find your club (opt-in club search) -> trust -> what we leave out
 * (billing) and roadmap link -> tool quiz -> finale. All copy and the live/planned status of every feature come from
 * `components/marketing/marketingData.ts` + the `Marketing*Translation.ts` files.
 */
export default function HomepagePageContent() {
    return (
        <div>
            <HeroScene />
            <DeviceShowcase />
            <MediaBreaks />
            <WeekStage />
            <RolePicker />
            <ClubTypes />
            <SupportedAssociations />
            <HelpSection />
            <OutreachSection />
            <ClubFinderSection />
            <TrustSection />
            <WhyTeaser />
            <RoadmapSketches />
            <ToolQuiz />
            <Finale />
        </div>
    );
}
