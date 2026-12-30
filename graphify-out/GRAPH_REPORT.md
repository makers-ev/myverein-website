# Graph Report - myverein-website  (2026-12-30)

## Corpus Check
- 581 files · ~478,149 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 5, .example 1, .conf 1)

## Summary
- 4359 nodes · 15919 edges · 173 communities (143 shown, 30 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.84)
- Token cost: 493,612 input · 0 output

## Graph Freshness
- Built from commit: `4967af02`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- assembly.ts
- app/page.tsx
- EventModals.tsx
- apiFetch
- contrast.test.ts
- AuthNav
- useLanguage() Hook
- memberLifecycle.ts
- documents.ts
- react
- lucide-react
- Settings.tsx
- SponsorFormDialog.tsx
- ApplicationForm.tsx
- AuthNav.tsx
- clubMembers.ts
- memberCsv.ts
- marketingData.ts
- GuestManage.tsx
- Security Notes
- (protected)/layout.tsx
- customFields.ts
- Notifications.tsx
- Orchestration Workflow
- LoadError
- Adding a New API Request (Guide)
- Pages Table
- _template_better-auth-backend
- ChangelogPageContent.tsx
- ApplicationReviewDialog.tsx
- opengraph-image.tsx
- clubSetup.ts
- formatDate
- eventErrorKey
- ProfilTab.tsx
- LoadingText
- LanguageContext.tsx
- myverein Logo (SVG)
- SEO Metadata System
- Orchestration Workflow
- LeadsPanel.tsx
- login-signup page
- app/layout.tsx
- consents.ts
- CustomFieldsPanel.tsx
- credentials.ts
- AttendancePanel.tsx
- privacyAdmin.ts
- HelperPlanPanel.tsx
- formEditor.ts
- ClubSearchPage.tsx
- GenerateDialog.tsx
- Orchestration Workflow
- FeaturesPageContent.tsx
- LanguageContext.tsx (i18n)
- ESLint Config
- Better Auth Website Template
- better-auth-website-template package.json
- PostCSS Config
- TypeScript Config
- HomepagePageContent
- ApiError
- privacyErrorKey
- next
- /login-signup
- /verify-email
- /reset-password
- /kalender
- /verfuegbarkeit
- /settings
- /contact
- /error
- 404 Not Found Page
- ClubDeletionPanel.tsx
- externalAccess.ts
- can
- ClubMailTemplatePanel.tsx
- standorte/ui.tsx
- timeTracking.ts
- FieldEditModal.tsx
- FormEditor.tsx
- MemberList.tsx
- vitest
- Orchestration
- notificationPreferences.ts
- clubQuery
- formEditor.test.ts
- StandorteTab.tsx
- formSchema.ts
- communication.ts
- AppShell.tsx
- PublicProfilePanel.tsx
- @testing-library/react
- publicClub.ts
- AnnouncementDetail.tsx
- AssociationReportDialog.tsx
- roleLabel
- FormRenderer.tsx
- MaterialTab.tsx
- route.ts
- ComposePanel.tsx
- ExternalAccessPanel.tsx
- IntroModal.tsx
- KeyManagement.tsx
- FormEditor
- memberPhoto.ts
- AvailabilityHints.tsx
- AuditLogPanel.tsx
- externalAccess.test.ts
- AbsenceForm.tsx
- ActiveClubProvider.tsx
- GlobalSearch.tsx
- ClubLinksCard.tsx
- Heute.tsx
- Standorte.tsx
- RoadmapPageContent.tsx
- MemberCardAdmin.tsx
- ApplicationForm
- with
- TimeTracking
- compilerOptions
- Verein.tsx
- Markdown.tsx
- ExitSection.tsx
- OccupancyTab.tsx
- Mitteilungen.tsx
- RidesPanel
- TimeEndForm
- dependencies
- PrivacyPanel.tsx
- WifiSection
- ChildrenFields.tsx
- eventAccess.ts
- ClubStatsPanel.tsx
- activeClub.ts
- RateCards
- RetentionPanel.tsx
- PublicClubView.tsx
- MemberPhotoSection.tsx
- devDependencies
- [slug]/page.tsx
- MemberConsents
- Network.tsx
- AudiencePicker.tsx
- keyHistory.ts
- package.json
- timeTracking.test.ts
- api-client.ts
- saveBlob
- uniqueKey
- documentAccess.ts
- LegalTranslation.ts
- scripts
- LinksSection
- FormVersionsDialog.tsx
- MemberExportDialog
- eslint.config.mjs
- loadAccountMembers.test.ts
- eventErrors.ts
- readImageSize
- createSerialQueue
- lighthouserc.js
- check-i18n.mjs
- error/page.tsx
- NotificationCard
- @testing-library/dom@^10.4.2
- @types/nodemailer@^7.0.12
- postcss.config.mjs
- CREDITS.md

## God Nodes (most connected - your core abstractions)
1. `useLanguage() Hook` - 593 edges
2. `apiFetch()` - 427 edges
3. `react` - 227 edges
4. `LoadingText()` - 182 edges
5. `lucide-react` - 156 edges
6. `formatDate()` - 135 edges
7. `vitest` - 130 edges
8. `LoadError()` - 121 edges
9. `UI_BTN_SECONDARY` - 116 edges
10. `memberErrorKey()` - 113 edges

## Surprising Connections (you probably didn't know these)
- `login-signup page` --references--> `callbackUrl Open-Redirect Protection`  [EXTRACTED]
  src/app/login-signup/page.tsx → README.md
- `CI GitHub Actions Workflow` --conceptually_related_to--> `Docker Two-Stage Build`  [INFERRED]
  .github/workflows/ci.yml → README.md
- `Dynamic rendering for per-request CSP nonce` --rationale_for--> `ADR-007: static prerender via CSP hash reverted`  [EXTRACTED]
  src/proxy.ts → README.md
- `Pages Table` --references--> `login-signup page`  [EXTRACTED]
  README.md → src/app/login-signup/page.tsx
- `login-signup page` --calls--> `authClient.requestPasswordReset`  [EXTRACTED]
  src/app/login-signup/page.tsx → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Orchestration + Subagent Review Cycle** — claude_orchestration_workflow, claude_agents_web_dev_agent, claude_agents_web_reviewer_agent [INFERRED 0.80]
- **SEO Metadata Pipeline for Public Pages** — readme_seo_metadata_system, readme_json_ld, readme_og_image_gen, src_app_sitemap [EXTRACTED 0.90]
- **Brand Logo Rebrand Asset Set** — public_myverein_logo_png, public_myverein_logo_svg, readme_project_config [INFERRED 0.80]

## Communities (173 total, 30 thin omitted)

### Community 0 - "assembly.ts"
Cohesion: 0.03
Nodes (147): Tab, AssemblyCockpit(), addProxy(), freeze(), run(), saveOverride(), setPresent(), QuorumBar() (+139 more)

### Community 1 - "app/page.tsx"
Cohesion: 0.08
Nodes (22): buildAdminNotificationEmail, buildConfirmationEmail, POST /api/contact route, CI GitHub Actions Workflow, Lighthouse CI Config, Website Template README, Docker Two-Stage Build, Lighthouse CI Audit (+14 more)

### Community 2 - "EventModals.tsx"
Cohesion: 0.04
Nodes (102): EventModal, KalenderPageContent(), afterChange(), colorFor(), goToday(), handleCellClick(), loadClubs(), openCreate() (+94 more)

### Community 3 - "apiFetch"
Cohesion: 0.05
Nodes (81): AbteilungenTab(), handleCreate(), VerfuegbarkeitPageContent(), deleteSlot(), handleAddException(), handleDeleteException(), handleTimeBlur(), handleToggle() (+73 more)

### Community 4 - "contrast.test.ts"
Cohesion: 0.06
Nodes (56): Website Template README, PaletteProvider, DEFAULT_CUSTOM, PaletteContext, PaletteContextValue, PaletteProvider(), usePalette, usePalette() (+48 more)

### Community 5 - "AuthNav"
Cohesion: 0.09
Nodes (21): ErrorPage, JsonLd component, LoginSignupPage, next-themes inline FOUC/transition script, Next.js Config, ProtectedLayout, Settings page (protected route), Home() (root page) (+13 more)

### Community 6 - "useLanguage() Hook"
Cohesion: 0.09
Nodes (59): HomepagePageContent(), BulletList(), COMPARE_ROWS, PRIVACY_POINTS, Rating, RatingCell(), SPECIAL_IDS, WhyPageContent() (+51 more)

### Community 7 - "memberLifecycle.ts"
Cohesion: 0.06
Nodes (64): InvitationContent(), inviteStores(), Shell(), View, Einladung(), ClubSettingsPanel(), save(), UnlinkDialog() (+56 more)

### Community 8 - "documents.ts"
Cohesion: 0.06
Nodes (63): Loaded, BrandingPanel(), preview(), save(), COLOR_FIELDS, TEXT_FIELDS, DocumentArchive(), FoldersResponse (+55 more)

### Community 9 - "react"
Cohesion: 0.10
Nodes (54): react, AvailabilityException, AvailabilitySlot, DEFAULT_ROW, MyClub, RowState, WEEKDAY_KEYS, AttendanceEntry (+46 more)

### Community 10 - "lucide-react"
Cohesion: 0.07
Nodes (41): lucide-react, ClubFinder(), State, ALLOWED_DOCUMENT_MIME_TYPES, CLAIMED_ROLES, ClaimedRole, ClubRegistration, DOCUMENT_KINDS (+33 more)

### Community 11 - "Settings.tsx"
Cohesion: 0.06
Nodes (33): Avatar, SettingsPageContent, SettingsPageContent(), disableTwoFactor(), handleDeleteAccount(), resetTwoFactorFlow(), verifyTwoFactor(), Settings() (+25 more)

### Community 12 - "SponsorFormDialog.tsx"
Cohesion: 0.09
Nodes (45): Section(), SponsorFormDialog(), chooseLogo(), remove(), save(), SponsorSaveResult, daysLeftText(), SponsorLogo() (+37 more)

### Community 13 - "ApplicationForm.tsx"
Cohesion: 0.08
Nodes (43): base, render(), ApplicationFormProps, SaveOutcome, SaveState, SubmittedResult, ClubState, DecidedItem() (+35 more)

### Community 14 - "AuthNav.tsx"
Cohesion: 0.07
Nodes (36): @heroicons/react@^2.2.0, @heroicons/react, LoginSignupFormInner(), goAfterLogin(), handleSubmit(), Mode, NotFound(), ResetPasswordPage() (+28 more)

### Community 15 - "clubMembers.ts"
Cohesion: 0.08
Nodes (46): Dialog, DepartmentOption, Field(), FormValues, HistoryList(), initialValues(), looksLikeEmail(), MAX (+38 more)

### Community 16 - "memberCsv.ts"
Cohesion: 0.08
Nodes (49): IssueOverview(), issueText(), KNOWN_ISSUES, MemberImportDialog(), commit(), downloadTemplate(), dryRun(), fail() (+41 more)

### Community 17 - "marketingData.ts"
Cohesion: 0.06
Nodes (43): CARD_LINES, ICONS, ToolIcon(), WORD_KEYS, BREAK_ITEMS, breakRows, clubIds, clubListKeys (+35 more)

### Community 18 - "GuestManage.tsx"
Cohesion: 0.12
Nodes (45): AnmeldungBestaetigen(), Anmeldung(), AnmeldungVerwalten(), GuestConfirm(), confirm(), View, GuestManage(), cancel() (+37 more)

### Community 19 - "Security Notes"
Cohesion: 0.25
Nodes (4): .env.example Configuration, next.config.ts Permissions-Policy, _template_better-auth-backend, ThemeProvider Nonce (next-themes)

### Community 20 - "(protected)/layout.tsx"
Cohesion: 0.16
Nodes (9): authClient, /notifications, Next.js Route Groups, (protected)/layout.tsx, Public Pages (/, /login-signup, /error), AuthNav, NotificationBell, useLanguage / t() (+1 more)

### Community 21 - "customFields.ts"
Cohesion: 0.10
Nodes (41): CustomFieldFormModal(), save(), visibilityDisabled(), MemberCustomFields(), Props, ChangeLocks, changeLocks(), CUSTOM_FIELD_TYPES (+33 more)

### Community 22 - "Notifications.tsx"
Cohesion: 0.15
Nodes (10): /admin/notification-templates, NotificationCard(), NotificationItem, NotificationsPageContent(), Tab, ADR-0009, useNotificationText(), Notifications() (+2 more)

### Community 23 - "Orchestration Workflow"
Cohesion: 0.36
Nodes (6): /graphify Skill, graphify . --update, graphify query CLI, graphify-out/graph.json, web-dev Subagent, web-reviewer Subagent

### Community 24 - "LoadError"
Cohesion: 0.11
Nodes (39): DokumentePageContent(), MyClub, ACK_TONE, AckNotice(), AcknowledgementInbox(), AnswerDialog(), decide(), viewDocument() (+31 more)

### Community 25 - "Adding a New API Request (Guide)"
Cohesion: 0.22
Nodes (4): src/lib/auth-client.ts, authClient.$fetch, authClient.getSession(), backendUrl

### Community 26 - "Pages Table"
Cohesion: 0.36
Nodes (8): authClient.resetPassword, /error, / (Homepage), 404 / not-found.tsx, Pages Table, /reset-password, /settings, /verify-email

### Community 27 - "_template_better-auth-backend"
Cohesion: 0.50
Nodes (3): auth-backend-template, Better Auth, _template_better-auth-backend

### Community 28 - "ChangelogPageContent.tsx"
Cohesion: 0.10
Nodes (21): /api/contact route (ContactCategory), Contact Email Templates, /contact, AboutPageContent(), DEVELOPERS, SectionHeading(), AboutPage(), metadata (+13 more)

### Community 29 - "ApplicationReviewDialog.tsx"
Cohesion: 0.10
Nodes (39): AnswerList(), ApplicationReviewDialog(), decide(), loadFile(), DecisionOutcome, Section(), ApplicationsPanel(), AnswerSummaryItem (+31 more)

### Community 30 - "opengraph-image.tsx"
Cohesion: 0.12
Nodes (16): AppleIcon(), contentType, runtime, size, contentType, Icon(), runtime, size (+8 more)

### Community 31 - "clubSetup.ts"
Cohesion: 0.09
Nodes (40): ClubSetupList(), SetupActionNotice(), SetupProgress(), StepRow(), ClubSetupTab(), ACKABLE, Hook, OPTIONAL (+32 more)

### Community 32 - "formatDate"
Cohesion: 0.10
Nodes (39): renderRow(), MemberCardView(), Modal(), OwnErasureRequest(), DamageReportsSection(), handleTriage(), load(), Chip() (+31 more)

### Community 33 - "eventErrorKey"
Cohesion: 0.08
Nodes (40): StationEditor(), remove(), save(), ParticipantsPanel(), changeStatus(), exportCsv(), Props, STATUS_TONE (+32 more)

### Community 34 - "ProfilTab.tsx"
Cohesion: 0.09
Nodes (36): FieldProps, NoModulesHint(), OwnMembership, ProfilTab(), askLeave(), focusField(), handleSave(), openSettings() (+28 more)

### Community 35 - "LoadingText"
Cohesion: 0.11
Nodes (34): AbstimmungenPageContent(), FamiliePageContent(), Abstimmungen(), Familie(), AbsenceForm(), OwnAbsencesPanel(), WardAbsences(), WardContacts() (+26 more)

### Community 36 - "LanguageContext.tsx"
Cohesion: 0.03
Nodes (92): AboutTranslation, Translation, REGION_ALIASES, resolveAcceptLanguage(), AssemblyTranslation, Translation, AuthTranslation, Translation (+84 more)

### Community 37 - "myverein Logo (SVG)"
Cohesion: 0.50
Nodes (5): myverein Logo (PNG), myverein Logo (SVG), POST /api/contact route, OG/Twitter Image Generation, project.config.json

### Community 38 - "SEO Metadata System"
Cohesion: 0.50
Nodes (3): JSON-LD Structured Data, / (Homepage), /verein

### Community 40 - "LeadsPanel.tsx"
Cohesion: 0.11
Nodes (37): LeadDialog(), convert(), remove(), run(), save(), LeadDialogResult, LeadRow(), LeadsPanel() (+29 more)

### Community 41 - "login-signup page"
Cohesion: 0.11
Nodes (30): authClient.requestPasswordReset, ForgotPasswordPrompt, metadata, metadata, metadata, ImprintPage, ImprintPage(), metadata (+22 more)

### Community 42 - "app/layout.tsx"
Cohesion: 0.07
Nodes (29): next-themes@^0.4.6, next-themes, metadata, RootLayout, safeMetadataBase, CookieCategory, CookieConsent, handleAcceptAll() (+21 more)

### Community 43 - "consents.ts"
Cohesion: 0.10
Nodes (36): cellTone(), ConsentOverviewPanel(), remind(), STATES, ConsentPurposesPanel(), PurposeCard(), patch(), PurposeForm (+28 more)

### Community 44 - "CustomFieldsPanel.tsx"
Cohesion: 0.11
Nodes (35): CustomFieldsPanel(), labelOf(), unarchive(), RemoveDialog(), remove(), ProfileModulesDialog(), toggle(), customFieldErrorKey() (+27 more)

### Community 45 - "credentials.ts"
Cohesion: 0.09
Nodes (38): react-dom, CredentialInput(), set(), enteredByKind(), EnteredByNote(), ExpiryBadge(), ICONS, render() (+30 more)

### Community 47 - "AttendancePanel.tsx"
Cohesion: 0.10
Nodes (36): AttendancePanel(), closeList(), schedule(), setStatus(), setSupervisors(), Props, SaveState, STATUS_STYLE (+28 more)

### Community 48 - "privacyAdmin.ts"
Cohesion: 0.08
Nodes (33): DpaBanner(), base, render(), FieldVisibility(), change(), JoinPrivacyNotice(), canDiff(), DIFF_MAX_WORDS (+25 more)

### Community 49 - "HelperPlanPanel.tsx"
Cohesion: 0.10
Nodes (36): HelperManage(), submit(), ShiftEditor(), loadSuggestions(), remove(), save(), ShiftFields(), HelperPlanPanel() (+28 more)

### Community 50 - "formEditor.ts"
Cohesion: 0.07
Nodes (37): cleanField(), cleanFields(), CONDITION_CODE, CONDITION_SOURCE_TYPES, ConditionOp, customFieldTypeFor(), EDITABLE_PURPOSES, EditorAction (+29 more)

### Community 51 - "ClubSearchPage.tsx"
Cohesion: 0.13
Nodes (31): ClubSearchRoute(), ClubSearchPage(), commit(), onSubmit(), ClubLogo(), ClubSearchResults(), Empty(), HitCard() (+23 more)

### Community 52 - "GenerateDialog.tsx"
Cohesion: 0.13
Nodes (30): GenerateDialog(), download(), retry(), useTemplateOffered(), AnnualDialog(), AnnualReportAction(), MemberListDialog(), MemberListReportAction() (+22 more)

### Community 54 - "FeaturesPageContent.tsx"
Cohesion: 0.13
Nodes (27): BuiltCapability, BuiltFeature, BuiltFeatureGroup, BuiltPlatform, FEATURE_GROUPS, NEW_HIGHLIGHTS, NewHighlight, capabilityMatches() (+19 more)

### Community 57 - "Better Auth Website Template"
Cohesion: 0.09
Nodes (21): Docker Two-Stage Build, Adding a new API request, Adding a protected page, Better Auth Website Template, code:ts (const { data, error } = await authClient.$fetch<{ data: Widg), code:ts (const incomingHeaders = await headers();), code:block3 (npm install), code:block4 (open http://localhost:3001) (+13 more)

### Community 62 - "ApiError"
Cohesion: 0.14
Nodes (26): CredentialsPanel(), CredentialsTable(), Outcome, fields, MemberDetailDialog(), ApiError, asOverview(), buildOverviewQuery() (+18 more)

### Community 63 - "privacyErrorKey"
Cohesion: 0.13
Nodes (28): Actions(), patch(), DataRequestsPanel(), DeadlineChip(), keptReasonLabel(), MemberErasureSection(), calculate(), execute() (+20 more)

### Community 64 - "next"
Cohesion: 0.10
Nodes (23): nextConfig, next, metadata, metadata, metadata, metadata, metadata, metadata (+15 more)

### Community 74 - "ClubDeletionPanel.tsx"
Cohesion: 0.13
Nodes (28): ArchiveCard(), download(), start(), ClubDeletionPanel(), cancel(), runPreview(), submit(), GuideLink() (+20 more)

### Community 75 - "externalAccess.ts"
Cohesion: 0.11
Nodes (28): ExternalInvitationContent(), Shell(), stores(), View, ExternalInvitation(), acceptFailure(), arr(), clearExternalToken() (+20 more)

### Community 76 - "can"
Cohesion: 0.12
Nodes (26): ICONS, can(), canSeeCredentialOverview(), ClubTab, FormsGate, formsGate(), FUNKTIONSTRAEGER, isGuardianOnly() (+18 more)

### Community 77 - "ClubMailTemplatePanel.tsx"
Cohesion: 0.12
Nodes (24): ClubMailTemplatePanel(), ClubRemindersPanel(), save(), GROUPS, NotificationCatalogInfo(), draftFromTemplate(), isValidReplyTo(), MAIL_PREVIEW_TEMPLATES (+16 more)

### Community 78 - "standorte/ui.tsx"
Cohesion: 0.12
Nodes (22): RESULT_TONE, LEVELS, ROLES, AccessLogRow, DELETE_REASONS, DeleteDialog(), MemberDocuments(), act() (+14 more)

### Community 79 - "timeTracking.ts"
Cohesion: 0.10
Nodes (25): GROUPS, Props, StundenBericht(), END_PROBLEM_KEY, EndProblem, EntryStatus, FORGOT_HINT_HOURS, MAX_ENTRY_HOURS (+17 more)

### Community 80 - "FieldEditModal.tsx"
Cohesion: 0.12
Nodes (24): asText(), Check(), ConditionValue(), FieldEditModal(), setType(), Labeled(), NUM_KEYS, NumKey (+16 more)

### Community 81 - "FormEditor.tsx"
Cohesion: 0.14
Nodes (25): FormConflictDialog(), moveField(), ChangeLine(), FormPublishDialog(), ProblemList(), FormsPanel(), createEventForm(), ChangeSummary (+17 more)

### Community 82 - "MemberList.tsx"
Cohesion: 0.09
Nodes (23): EMPTY_FILTERS, Filters, MemberList(), sortHeader(), toggleColumn(), toggleSort(), OPTIONAL_COLUMNS, OptionalColumn (+15 more)

### Community 83 - "vitest"
Cohesion: 0.12
Nodes (13): vitest, sources(), root, sources, root, sources, StepMeta, DEFAULT_DOCS_URL (+5 more)

### Community 84 - "Orchestration"
Cohesion: 0.40
Nodes (4): Available subagents in this repo, Graphify, Orchestration, Protected-by-default routing

### Community 85 - "notificationPreferences.ts"
Cohesion: 0.14
Nodes (24): Abmelden(), Shell(), UnsubscribeContent(), unsubscribe(), View, CHANNEL_ORDER, NotificationPreferences(), toggle() (+16 more)

### Community 86 - "clubQuery"
Cohesion: 0.16
Nodes (28): AttachmentPicker(), ClubInfoDialog(), download(), remove(), Editor(), save(), Mode, VersionDetail (+20 more)

### Community 87 - "formEditor.test.ts"
Cohesion: 0.14
Nodes (25): OptionsEditor(), addOption(), canMove(), canSaveDraft(), ConditionProblem, conditionProblem(), conditionsLostByMove(), editorReducer() (+17 more)

### Community 88 - "StandorteTab.tsx"
Cohesion: 0.14
Nodes (22): LocationKeyHolder, InfoRow(), Location, LocationDetail(), LocationDetailData, LocationDraft, LocationFormModal(), LocationGrid() (+14 more)

### Community 89 - "formSchema.ts"
Cohesion: 0.14
Nodes (25): canonical(), carryAnswers(), CHILD_WARNINGS, ChildWarning, cleanValue(), conditionHolds(), DETAIL_CODE_KEYS, diffAnswers() (+17 more)

### Community 90 - "communication.ts"
Cohesion: 0.12
Nodes (25): InboxCard(), InboxPanel(), loadMore(), toggle(), AnnouncementInput, AudiencePreview, Channel, CHANNELS (+17 more)

### Community 91 - "AppShell.tsx"
Cohesion: 0.16
Nodes (21): useActiveClub(), Breadcrumbs(), readCollapsed(), ShellBody(), toggleCollapsed(), writeCollapsed(), ClubDeletionBanner(), ClubReadOnly (+13 more)

### Community 92 - "PublicProfilePanel.tsx"
Cohesion: 0.15
Nodes (25): CheckList(), detailsCode(), editorErrorKey(), GalleryField(), add(), ImageField(), pick(), orNull() (+17 more)

### Community 93 - "@testing-library/react"
Cohesion: 0.08
Nodes (15): @testing-library/user-event@^14.6.13, @testing-library/react, @testing-library/user-event, apiFetch, Hook, permissions, LINKS, signOut (+7 more)

### Community 94 - "publicClub.ts"
Cohesion: 0.13
Nodes (24): robots(), sitemap(), arr(), CLUB_SLUG_FORMAT, fetchSitemapClubs(), IMAGE_TYPES, LeadBody, named() (+16 more)

### Community 95 - "AnnouncementDetail.tsx"
Cohesion: 0.15
Nodes (24): AnnouncementDetail(), cancelScheduled(), remove(), withdraw(), DeliveryStatus(), resend(), RECIPIENT_STATUSES, Stat() (+16 more)

### Community 98 - "AssociationReportDialog.tsx"
Cohesion: 0.18
Nodes (21): AssociationReportDialog(), run(), ageGroupLabels(), AgeMode, DEFAULT_AGE_BANDS, DEFAULT_COLUMNS, defaultOptions(), Delimiter (+13 more)

### Community 99 - "roleLabel"
Cohesion: 0.13
Nodes (19): SectionCard(), VereinsinfoTab(), ExpiringRolesCard(), ICON, TermBadge(), todayBerlin(), TONE, label() (+11 more)

### Community 100 - "FormRenderer.tsx"
Cohesion: 0.16
Nodes (21): BufferedInput(), fieldDomId(), FieldShell(), FormRenderer(), pickDocument(), remove(), renderField(), runUpload() (+13 more)

### Community 101 - "MaterialTab.tsx"
Cohesion: 0.12
Nodes (20): conditionTone(), DAMAGE_STATUSES, DamageStatus, damageText, damageTone, formatEuros(), InventoryDamageReport, InventoryItem (+12 more)

### Community 102 - "route.ts"
Cohesion: 0.15
Nodes (17): buildTransporter(), CATEGORIES, ContactCategory, ContactPayload, LOGO_PATH, POST(), beta, fetchMock (+9 more)

### Community 103 - "ComposePanel.tsx"
Cohesion: 0.22
Nodes (20): ComposePanel(), payload(), persist(), saveDraft(), send(), PreviewBox(), audienceIsEmpty(), buildChannels() (+12 more)

### Community 104 - "ExternalAccessPanel.tsx"
Cohesion: 0.12
Nodes (21): EmptyState(), Skeleton(), dateTime(), ExternalAccessPanel(), act(), removeAccess(), resend(), revoke() (+13 more)

### Community 105 - "IntroModal.tsx"
Cohesion: 0.13
Nodes (15): AreaStep(), INTRO_SEEN_KEY, IntroModal(), MapStep(), Row(), SETUP_INTRO_SEEN_PREFIX, SetupStep(), ADMIN (+7 more)

### Community 106 - "KeyManagement.tsx"
Cohesion: 0.15
Nodes (19): HistoryState, IssueKeyModal(), KeyHoldersSection(), KeyLocation, KeyManagement(), ReturnKeyModal(), LinkFormModal(), VisibilityField() (+11 more)

### Community 107 - "FormEditor"
Cohesion: 0.15
Nodes (18): FormEditor(), archive(), discard(), draftIsCurrent(), keepMine(), loadLatest(), persistDraft(), publish() (+10 more)

### Community 108 - "memberPhoto.ts"
Cohesion: 0.18
Nodes (21): MemberPhotoDialog(), handleFile(), handleSave(), checkImageSize(), checkPhotoFile(), clamp(), cropRect(), CropState (+13 more)

### Community 109 - "AvailabilityHints.tsx"
Cohesion: 0.18
Nodes (16): AvailabilityHints(), Props, Result, Summary(), fetchMock, props, WAIT, AvailabilityHints (+8 more)

### Community 110 - "AuditLogPanel.tsx"
Cohesion: 0.18
Nodes (16): AuditLogPanel(), exportCsv(), AuditMemberFocus, EMPTY, AUDIT_GROUPS, AUDIT_PAGE_SIZE, AuditEntry, AuditFilter (+8 more)

### Community 111 - "externalAccess.test.ts"
Cohesion: 0.14
Nodes (14): AssignmentDialog(), remove(), save(), InviteDialog(), send(), assignmentBody(), assignmentProblem(), emptyAssignmentForm() (+6 more)

### Community 112 - "AbsenceForm.tsx"
Cohesion: 0.21
Nodes (16): handleSubmit(), AbsenceList(), withdraw(), EventAbsenceOverlay(), Absence, ABSENCE_KINDS, absenceBody(), absenceErrorKey() (+8 more)

### Community 113 - "ActiveClubProvider.tsx"
Cohesion: 0.15
Nodes (16): ActiveClubProvider(), ActiveClubValue, Ctx, normalizeRoleTypes(), normalizeScheduledFor(), ShellClub, apiFetch, CLUBS (+8 more)

### Community 114 - "GlobalSearch.tsx"
Cohesion: 0.17
Nodes (13): GROUPS, SearchBox(), flattenSearch(), isSearchable(), MIN_QUERY_LENGTH, SearchGroupId, SearchHit, searchPath() (+5 more)

### Community 115 - "ClubLinksCard.tsx"
Cohesion: 0.18
Nodes (18): CATEGORY_ICONS, categoryOf(), CLUB_LINK_CATEGORIES, ClubLink, ClubLinkCategory, ClubLinksCard(), move(), remove() (+10 more)

### Community 116 - "Heute.tsx"
Cohesion: 0.21
Nodes (16): Card(), Count(), HeutePageContent(), day(), when(), Heute(), fmt(), dateLocale() (+8 more)

### Community 117 - "Standorte.tsx"
Cohesion: 0.17
Nodes (15): MyClub, StandortePageContent(), loadClubs(), Tab, Standorte(), LoansSection(), act(), loadLoans() (+7 more)

### Community 118 - "RoadmapPageContent.tsx"
Cohesion: 0.15
Nodes (16): BugStatus, KNOWN_BUGS, KnownBug, metadata, RoadmapPage(), ROADMAP_ITEMS, RoadmapItem, RoadmapStatus (+8 more)

### Community 119 - "MemberCardAdmin.tsx"
Cohesion: 0.20
Nodes (16): CardsBoardPanel(), print(), CardVerify(), check(), MemberCardAdmin(), act(), MemberPicker(), openPdf() (+8 more)

### Community 120 - "ApplicationForm"
Cohesion: 0.29
Nodes (20): ApplicationForm(), createDraft(), discard(), ensureDraft(), handleChange(), handleOutdated(), removeFile(), savePending() (+12 more)

### Community 121 - "with"
Cohesion: 0.11
Nodes (18): ALLOWED_HOSTS, NEXT_PUBLIC_BACKEND_URL, jobs, website, name, on, continue-on-error, run (+10 more)

### Community 122 - "TimeTracking"
Cohesion: 0.13
Nodes (13): { confirmMock }, err(), fetchMock, ui(), TimeTracking(), act(), discard(), rejectEntry() (+5 more)

### Community 123 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 124 - "Verein.tsx"
Cohesion: 0.14
Nodes (16): BoardMember, ClubInfo, ClubInfoPage, Department, MyClub, Tab, TAB_HELP, VereinPageContent() (+8 more)

### Community 125 - "Markdown.tsx"
Cohesion: 0.22
Nodes (13): HEADING_CLASS, renderBlock(), renderInline(), Block, Inline, paragraphInline(), parseInline(), parseMarkdown() (+5 more)

### Community 126 - "ExitSection.tsx"
Cohesion: 0.29
Nodes (13): CancelDialog(), requestClose(), submit(), statusTone, exitDialogTouched(), exitFormFields(), ExitRepin, exitRequestBody() (+5 more)

### Community 127 - "OccupancyTab.tsx"
Cohesion: 0.27
Nodes (13): ConflictResult, HOURS, OccupancyTab(), addDays(), Block, blockOnDay(), bookingProblem(), GRID_END_HOUR (+5 more)

### Community 128 - "Mitteilungen.tsx"
Cohesion: 0.16
Nodes (13): AUTHOR_TABS, Department, MeLite, MEMBER_TABS, MitteilungenPageContent(), MyClub, Tab, Mitteilungen() (+5 more)

### Community 129 - "RidesPanel"
Cohesion: 0.20
Nodes (14): RideForm(), submit(), RidesPanel(), act(), MAX_SEATS, pendingRequests(), requestFor(), RequestStatus (+6 more)

### Community 130 - "TimeEndForm"
Cohesion: 0.19
Nodes (13): entry, err(), fetchMock, pick(), setup(), TimeEndForm(), submit(), endTimeErrorKey() (+5 more)

### Community 131 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, better-auth@^1.7.14, js-cookie@^3.0.5, lucide-react@^0.555.0, next@^16.4.6, @next/third-parties@^16.2.10, nodemailer@^10.1.4, qrcode.react@^4.2.0 (+7 more)

### Community 132 - "PrivacyPanel.tsx"
Cohesion: 0.19
Nodes (11): DpaPanel(), accept(), OldVersion(), PrivacyNoticePanel(), publish(), PrivacyPanel(), render(), VIEW_HELP (+3 more)

### Community 133 - "WifiSection"
Cohesion: 0.30
Nodes (11): CopyButton(), WifiFormModal(), WifiQrModal(), WifiSection(), buildWifiQrPayload(), escapeWifiField(), isWifiSecurity(), securityOf() (+3 more)

### Community 134 - "ChildrenFields.tsx"
Cohesion: 0.30
Nodes (8): ChildrenFields(), ChildSection(), asChildren(), Child, childName(), anyDirty(), DirtyMap, setDirtyFlag()

### Community 135 - "eventAccess.ts"
Cohesion: 0.21
Nodes (12): canForCalendar(), canSeeAttendanceGroup(), canTrackTime(), canUseTimeTracking(), CLUB_WIDE, EventPermission, EventTab, holdsClubWide() (+4 more)

### Community 136 - "ClubStatsPanel.tsx"
Cohesion: 0.21
Nodes (10): ColumnChart(), ColumnDatum, ColumnSeries, HBarItem, HBarList(), Card(), ClubStats, ClubStatsPanel() (+2 more)

### Community 137 - "activeClub.ts"
Cohesion: 0.24
Nodes (11): InboxLink(), ADR-0006, ACTIVE_CLUB_EVENT, chooseClub(), getStoredClubId(), subscribe(), clubs, useStoredClubId() (+3 more)

### Community 138 - "RateCards"
Cohesion: 0.27
Nodes (13): RateCards(), cardTarget(), fmt(), list(), remove(), reset(), startEdit(), submit() (+5 more)

### Community 139 - "RetentionPanel.tsx"
Cohesion: 0.22
Nodes (11): Period(), RetentionPanel(), RetentionRun, RuleRow(), run(), save(), daysLabel(), RetentionPolicies (+3 more)

### Community 140 - "PublicClubView.tsx"
Cohesion: 0.22
Nodes (13): inquiryErrorKey(), InquiryForm(), attrs(), bad(), fieldHint(), submit(), EventTime(), JoinLink() (+5 more)

### Community 141 - "MemberPhotoSection.tsx"
Cohesion: 0.25
Nodes (10): MemberAvatar(), SIZES, MemberPhotoSection(), remove(), upload(), initialsOf(), isMinorBirthDate(), PHOTO_MAX_BYTES (+2 more)

### Community 142 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, jsdom@^31.0.1, tailwindcss@^4, @testing-library/react@^16.3.3, @types/js-cookie@^3.0.6, @types/react@^19, @types/react-dom@^19, vitest@^4.1.12 (+5 more)

### Community 143 - "[slug]/page.tsx"
Cohesion: 0.29
Nodes (10): generateMetadata(), load, Props, PublicClubPage(), PublicUnavailable(), fetchPublicClub(), metaDescription(), publicClubJsonLd() (+2 more)

### Community 144 - "MemberConsents"
Cohesion: 0.23
Nodes (10): DataExportSection(), Format, ConsentHistory(), MemberConsents(), decide(), openProof(), submitProof(), Block() (+2 more)

### Community 145 - "Network.tsx"
Cohesion: 0.23
Nodes (10): EDGES, FILL, Network(), Node, NODES, stepFor(), STROKE, Options (+2 more)

### Community 146 - "AudiencePicker.tsx"
Cohesion: 0.23
Nodes (10): AudiencePicker(), CheckChip(), Group(), MemberSearch(), PickedMember, PickerDepartment, toggle(), MemberListResponse (+2 more)

### Community 147 - "keyHistory.ts"
Cohesion: 0.29
Nodes (9): KeyHistorySection(), formatBerlinDateTime(), isKeyAction(), KEY_HISTORY_PAGE_SIZE, KeyAction, KeyHistoryEntry, keyHistoryQuery(), KeyHistoryResponse (+1 more)

### Community 148 - "package.json"
Cohesion: 0.20
Nodes (9): @tailwindcss/postcss@^4, @types/node@^20, typescript@^5, name, private, version, @tailwindcss/postcss, @types/node (+1 more)

### Community 149 - "timeTracking.test.ts"
Cohesion: 0.20
Nodes (7): Duration(), groupRateCards(), ManualProblem, RATE_ROLES, rateRangeProblem(), RunningState, splitMinutes()

### Community 150 - "api-client.ts"
Cohesion: 0.29
Nodes (8): ApiFetchOptions, cachePolicyFor(), CLUB_DELETION_PENDING_CODE, DPA_REQUIRED_EVENT, isWriteLockExempt(), parseJsonPlain(), fetchMock, WRITE_LOCK_EXEMPT

### Community 151 - "saveBlob"
Cohesion: 0.43
Nodes (8): exportCalendar(), downloadPostList(), exportAs(), download(), run(), download(), fetchFileBlob(), saveBlob()

### Community 152 - "uniqueKey"
Cohesion: 0.29
Nodes (8): setLabel(), setLabel(), addConsent(), addPrivacyBlock(), isValidFieldKey(), newField(), uniqueKey(), ok()

### Community 153 - "documentAccess.ts"
Cohesion: 0.50
Nodes (6): archiveVisible(), DocumentsGate, documentsGate(), DocumentsTab, documentsTabs(), showsDocumentSettings()

### Community 154 - "LegalTranslation.ts"
Cohesion: 0.33
Nodes (4): <app-name> Placeholder, LegalTranslation, DOCS, Translation

### Community 155 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, check:i18n, dev, lint, start, test

### Community 156 - "LinksSection"
Cohesion: 0.43
Nodes (4): LinksSection(), isLocationVisibility(), LOCATION_VISIBILITIES, visibilityOf()

### Community 157 - "FormVersionsDialog.tsx"
Cohesion: 0.48
Nodes (6): FormVersionsDialog(), StatusChip(), statusClass, VersionView(), FormVersionSummary, previewFields()

### Community 158 - "MemberExportDialog"
Cohesion: 0.52
Nodes (7): MemberExportDialog(), download(), buildExportQuery(), defaultExportColumns(), isRateLimited(), selectableColumns(), toggleExportColumn()

### Community 159 - "eslint.config.mjs"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@^16.2.12, eslint, eslint-config-next

### Community 160 - "loadAccountMembers.test.ts"
Cohesion: 0.40
Nodes (3): clearAccountMembersCache(), ApiError, apiFetch

### Community 161 - "eventErrors.ts"
Cohesion: 0.53
Nodes (4): EVENT_ERROR_CODES, EventErrorCode, eventErrorCode(), clockOutErrorKey()

### Community 168 - "NotificationCard"
Cohesion: 0.67
Nodes (3): NotificationCard, NotificationsPageContent, useNotificationText

## Knowledge Gaps
- **71 isolated node(s):** `ADR-0005`, `ADR-0007`, `ADR-0009`, `ADR-0006`, `ADR-0009` (+66 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1109 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useLanguage() Hook` connect `useLanguage() Hook` to `assembly.ts`, `EventModals.tsx`, `apiFetch`, `contrast.test.ts`, `AuthNav`, `memberLifecycle.ts`, `documents.ts`, `react`, `lucide-react`, `Settings.tsx`, `SponsorFormDialog.tsx`, `ApplicationForm.tsx`, `AuthNav.tsx`, `clubMembers.ts`, `memberCsv.ts`, `marketingData.ts`, `GuestManage.tsx`, `customFields.ts`, `Notifications.tsx`, `LoadError`, `ChangelogPageContent.tsx`, `ApplicationReviewDialog.tsx`, `clubSetup.ts`, `formatDate`, `eventErrorKey`, `ProfilTab.tsx`, `LoadingText`, `LanguageContext.tsx`, `LeadsPanel.tsx`, `login-signup page`, `app/layout.tsx`, `consents.ts`, `CustomFieldsPanel.tsx`, `credentials.ts`, `AttendancePanel.tsx`, `privacyAdmin.ts`, `HelperPlanPanel.tsx`, `ClubSearchPage.tsx`, `GenerateDialog.tsx`, `FeaturesPageContent.tsx`, `ApiError`, `privacyErrorKey`, `ClubDeletionPanel.tsx`, `externalAccess.ts`, `can`, `ClubMailTemplatePanel.tsx`, `standorte/ui.tsx`, `timeTracking.ts`, `FieldEditModal.tsx`, `FormEditor.tsx`, `MemberList.tsx`, `vitest`, `notificationPreferences.ts`, `clubQuery`, `formEditor.test.ts`, `StandorteTab.tsx`, `communication.ts`, `AppShell.tsx`, `PublicProfilePanel.tsx`, `AnnouncementDetail.tsx`, `AssociationReportDialog.tsx`, `roleLabel`, `FormRenderer.tsx`, `MaterialTab.tsx`, `ComposePanel.tsx`, `ExternalAccessPanel.tsx`, `IntroModal.tsx`, `KeyManagement.tsx`, `FormEditor`, `memberPhoto.ts`, `AvailabilityHints.tsx`, `AuditLogPanel.tsx`, `externalAccess.test.ts`, `AbsenceForm.tsx`, `GlobalSearch.tsx`, `ClubLinksCard.tsx`, `Heute.tsx`, `Standorte.tsx`, `RoadmapPageContent.tsx`, `MemberCardAdmin.tsx`, `ApplicationForm`, `TimeTracking`, `Verein.tsx`, `Markdown.tsx`, `ExitSection.tsx`, `OccupancyTab.tsx`, `Mitteilungen.tsx`, `RidesPanel`, `TimeEndForm`, `PrivacyPanel.tsx`, `ChildrenFields.tsx`, `ClubStatsPanel.tsx`, `activeClub.ts`, `RateCards`, `RetentionPanel.tsx`, `PublicClubView.tsx`, `MemberPhotoSection.tsx`, `[slug]/page.tsx`, `MemberConsents`, `Network.tsx`, `AudiencePicker.tsx`, `keyHistory.ts`, `timeTracking.test.ts`, `FormVersionsDialog.tsx`, `MemberExportDialog`?**
  _High betweenness centrality (0.245) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `apiFetch()` (e.g. with `AvailabilityHints.test.tsx` and `TimeEndForm.test.tsx`) actually correct?**
  _`apiFetch()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0005`, `ADR-0007`, `ADR-0009` to the rest of the system?**
  _71 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `assembly.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.031123746820290288 - nodes in this community are weakly interconnected._
- **Why does `apiFetch()` connect `apiFetch` to `assembly.ts`, `EventModals.tsx`, `AuthNav`, `memberLifecycle.ts`, `documents.ts`, `react`, `lucide-react`, `SponsorFormDialog.tsx`, `ApplicationForm.tsx`, `AuthNav.tsx`, `clubMembers.ts`, `memberCsv.ts`, `customFields.ts`, `LoadError`, `ApplicationReviewDialog.tsx`, `clubSetup.ts`, `formatDate`, `eventErrorKey`, `ProfilTab.tsx`, `LoadingText`, `LeadsPanel.tsx`, `consents.ts`, `CustomFieldsPanel.tsx`, `AttendancePanel.tsx`, `privacyAdmin.ts`, `HelperPlanPanel.tsx`, `GenerateDialog.tsx`, `ApiError`, `privacyErrorKey`, `ClubDeletionPanel.tsx`, `externalAccess.ts`, `ClubMailTemplatePanel.tsx`, `standorte/ui.tsx`, `timeTracking.ts`, `FormEditor.tsx`, `MemberList.tsx`, `notificationPreferences.ts`, `clubQuery`, `StandorteTab.tsx`, `communication.ts`, `PublicProfilePanel.tsx`, `AnnouncementDetail.tsx`, `AssociationReportDialog.tsx`, `roleLabel`, `MaterialTab.tsx`, `ComposePanel.tsx`, `ExternalAccessPanel.tsx`, `KeyManagement.tsx`, `FormEditor`, `AvailabilityHints.tsx`, `AuditLogPanel.tsx`, `externalAccess.test.ts`, `AbsenceForm.tsx`, `ActiveClubProvider.tsx`, `GlobalSearch.tsx`, `ClubLinksCard.tsx`, `Heute.tsx`, `Standorte.tsx`, `MemberCardAdmin.tsx`, `ApplicationForm`, `TimeTracking`, `Verein.tsx`, `ExitSection.tsx`, `OccupancyTab.tsx`, `Mitteilungen.tsx`, `RidesPanel`, `TimeEndForm`, `PrivacyPanel.tsx`, `WifiSection`, `ChildrenFields.tsx`, `ClubStatsPanel.tsx`, `activeClub.ts`, `RateCards`, `RetentionPanel.tsx`, `MemberPhotoSection.tsx`, `MemberConsents`, `AudiencePicker.tsx`, `keyHistory.ts`, `api-client.ts`, `LinksSection`, `FormVersionsDialog.tsx`, `MemberExportDialog`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `app/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08235294117647059 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `assembly.ts`, `app/page.tsx`, `EventModals.tsx`, `apiFetch`, `contrast.test.ts`, `memberLifecycle.ts`, `documents.ts`, `lucide-react`, `Settings.tsx`, `SponsorFormDialog.tsx`, `ApplicationForm.tsx`, `AuthNav.tsx`, `clubMembers.ts`, `memberCsv.ts`, `marketingData.ts`, `GuestManage.tsx`, `customFields.ts`, `LoadError`, `ApplicationReviewDialog.tsx`, `clubSetup.ts`, `eventErrorKey`, `ProfilTab.tsx`, `LoadingText`, `LanguageContext.tsx`, `LeadsPanel.tsx`, `consents.ts`, `CustomFieldsPanel.tsx`, `credentials.ts`, `AttendancePanel.tsx`, `privacyAdmin.ts`, `HelperPlanPanel.tsx`, `formEditor.ts`, `ClubSearchPage.tsx`, `GenerateDialog.tsx`, `FeaturesPageContent.tsx`, `ApiError`, `ClubDeletionPanel.tsx`, `can`, `ClubMailTemplatePanel.tsx`, `FieldEditModal.tsx`, `FormEditor.tsx`, `notificationPreferences.ts`, `formEditor.test.ts`, `StandorteTab.tsx`, `formSchema.ts`, `AppShell.tsx`, `@testing-library/react`, `AssociationReportDialog.tsx`, `roleLabel`, `FormRenderer.tsx`, `route.ts`, `ComposePanel.tsx`, `IntroModal.tsx`, `AvailabilityHints.tsx`, `AuditLogPanel.tsx`, `externalAccess.test.ts`, `AbsenceForm.tsx`, `ActiveClubProvider.tsx`, `GlobalSearch.tsx`, `ClubLinksCard.tsx`, `Heute.tsx`, `Standorte.tsx`, `MemberCardAdmin.tsx`, `TimeTracking`, `Markdown.tsx`, `ExitSection.tsx`, `OccupancyTab.tsx`, `RidesPanel`, `TimeEndForm`, `PrivacyPanel.tsx`, `WifiSection`, `ChildrenFields.tsx`, `eventAccess.ts`, `activeClub.ts`, `MemberPhotoSection.tsx`, `devDependencies`, `[slug]/page.tsx`, `keyHistory.ts`, `package.json`, `timeTracking.test.ts`, `api-client.ts`, `documentAccess.ts`, `LegalTranslation.ts`, `LinksSection`, `loadAccountMembers.test.ts`, `eventErrors.ts`, `createSerialQueue`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._