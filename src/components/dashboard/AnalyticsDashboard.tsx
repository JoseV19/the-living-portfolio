"use client";

import { useState, useMemo } from "react";
import AnalyticsChart from "@/components/dashboard/AnalyticsChart";
import DateRangeSelector from "@/components/dashboard/DateRangeSelector";
import ReferrersChart from "@/components/dashboard/ReferrersChart";
import TopProjectsTable from "@/components/dashboard/TopProjectsTable";
import OnboardingCompletionChart from "@/components/dashboard/OnboardingCompletionChart";
import StaleMembersAlert from "@/components/dashboard/StaleMembersAlert";
import ActivityHeatmap from "@/components/dashboard/ActivityHeatmap";
import ExportCSVButton from "@/components/dashboard/ExportCSVButton";
import DashboardFilters from "@/components/dashboard/DashboardFilters";
import GoalsTargetsCard from "@/components/dashboard/GoalsTargetsCard";
import OnboardingBurndownChart from "@/components/dashboard/OnboardingBurndownChart";
import LiveActivityFeed from "@/components/dashboard/LiveActivityFeed";
import WeeklyDigestCard from "@/components/dashboard/WeeklyDigestCard";
import NotificationRulesCard from "@/components/dashboard/NotificationRulesCard";
import MemberDrilldownModal from "@/components/dashboard/MemberDrilldownModal";
import TeamHealthScoreCard from "@/components/dashboard/TeamHealthScoreCard";
import ChecklistProgressCard from "@/components/dashboard/ChecklistProgressCard";
import AuditLogCard from "@/components/dashboard/AuditLogCard";
import type { AnalyticsDashboardData, AnalyticsRow, NotificationRule } from "@/types/database";

interface AnalyticsDashboardProps {
  data: AnalyticsDashboardData;
}

export default function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const [dateRange, setDateRange] = useState<7 | 14 | 30 | 90>(30);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [drilldownMemberName, setDrilldownMemberName] = useState<string | null>(null);
  const [notificationRules, setNotificationRules] = useState<NotificationRule[]>(
    data.notificationRules
  );

  const { daily, members, repos, hourlyActivity } = data;

  // Slice by date range
  const slicedData = daily.slice(-dateRange);
  const previousData = daily.slice(-dateRange * 2, -dateRange);

  // Apply filters
  const filteredSlicedData = useMemo(() => {
    let filtered = slicedData;

    if (selectedRepo) {
      filtered = filtered.map((row) => {
        const repoCount = row.click_data?.repo_activity?.[selectedRepo] ?? 0;
        return {
          ...row,
          views_count: repoCount,
          click_data: {
            ...row.click_data,
            repo_activity: { [selectedRepo]: repoCount },
          },
        } as AnalyticsRow;
      });
    }

    if (selectedMember) {
      filtered = filtered.map((row) => {
        const memberCount = row.click_data?.member_activity?.[selectedMember] ?? 0;
        return {
          ...row,
          unique_visitors: memberCount > 0 ? 1 : 0,
          click_data: {
            ...row.click_data,
            member_activity: { [selectedMember]: memberCount },
          },
        } as AnalyticsRow;
      });
    }

    return filtered;
  }, [slicedData, selectedRepo, selectedMember]);

  const filteredPreviousData = useMemo(() => {
    let filtered = previousData;

    if (selectedRepo) {
      filtered = filtered.map((row) => {
        const repoCount = row.click_data?.repo_activity?.[selectedRepo] ?? 0;
        return {
          ...row,
          views_count: repoCount,
          click_data: {
            ...row.click_data,
            repo_activity: { [selectedRepo]: repoCount },
          },
        } as AnalyticsRow;
      });
    }

    if (selectedMember) {
      filtered = filtered.map((row) => {
        const memberCount = row.click_data?.member_activity?.[selectedMember] ?? 0;
        return {
          ...row,
          unique_visitors: memberCount > 0 ? 1 : 0,
          click_data: {
            ...row.click_data,
            member_activity: { [selectedMember]: memberCount },
          },
        } as AnalyticsRow;
      });
    }

    return filtered;
  }, [previousData, selectedRepo, selectedMember]);

  const filteredMembers = useMemo(() => {
    if (!selectedMember) return members;
    return members.filter((m) => m.name === selectedMember);
  }, [members, selectedMember]);

  // Drill-down modal member
  const drilldownMember = drilldownMemberName
    ? members.find((m) => m.name === drilldownMemberName) ?? null
    : null;

  function handleRuleToggle(ruleId: string, enabled: boolean) {
    setNotificationRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled } : r))
    );
  }

  function handleMemberClick(memberName: string) {
    setDrilldownMemberName(memberName);
  }

  return (
    <div className="space-y-6">
      {/* Row 1: Filters + Date Range + Export */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardFilters
          repos={repos}
          members={members}
          selectedRepo={selectedRepo}
          selectedMember={selectedMember}
          onRepoChange={setSelectedRepo}
          onMemberChange={setSelectedMember}
        />
        <div className="flex items-center gap-3">
          <DateRangeSelector
            value={dateRange}
            onChange={(d) => setDateRange(d as 7 | 14 | 30 | 90)}
          />
          <ExportCSVButton data={filteredSlicedData} dateRange={dateRange} />
        </div>
      </div>

      {/* Row 2: Stat cards with period comparison + Area chart */}
      <AnalyticsChart data={filteredSlicedData} previousData={filteredPreviousData} />

      {/* Row 3: Onboarding Progress + Goals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <OnboardingCompletionChart members={filteredMembers} />
        <GoalsTargetsCard goal={data.goal} />
      </div>

      {/* Row 4: Team Health + Checklist Progress */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TeamHealthScoreCard
          healthScores={data.healthScores}
          onMemberClick={handleMemberClick}
        />
        <ChecklistProgressCard
          checklist={data.checklist}
          memberCount={data.members.length}
        />
      </div>

      {/* Row 5: Burndown + Stale Members */}
      <div className="grid gap-6 lg:grid-cols-2">
        <OnboardingBurndownChart burndown={data.burndown} targetDate={data.goal.target_date} />
        <StaleMembersAlert members={filteredMembers} onMemberClick={handleMemberClick} />
      </div>

      {/* Row 5: Activity Heatmap */}
      <ActivityHeatmap hourlyActivity={hourlyActivity} dateRange={dateRange} />

      {/* Row 6: Repo Activity + Top Members */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ReferrersChart data={filteredSlicedData} repos={repos} />
        <TopProjectsTable data={filteredSlicedData} onMemberClick={handleMemberClick} />
      </div>

      {/* Row 7: Live Feed + Weekly Digest */}
      <div className="grid gap-6 lg:grid-cols-2">
        <LiveActivityFeed events={data.activityFeed} />
        <WeeklyDigestCard digest={data.weeklyDigest} />
      </div>

      {/* Row 9: Audit Log */}
      <AuditLogCard entries={data.auditLog} />

      {/* Row 10: Notification Rules */}
      <NotificationRulesCard rules={notificationRules} onToggle={handleRuleToggle} />

      {/* Member Drill-down Modal */}
      {drilldownMember && (
        <MemberDrilldownModal
          member={drilldownMember}
          dailyData={slicedData}
          activityFeed={data.activityFeed}
          milestones={data.milestones}
          onClose={() => setDrilldownMemberName(null)}
        />
      )}
    </div>
  );
}
