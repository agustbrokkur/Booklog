import styled from "styled-components";
import { useMemo } from "react";
import { BarChart3, BookOpen, CheckCircle2, Heart, Link2, Library, Repeat, Star, Tags, User } from "lucide-react";
import { useLibrary } from "../hooks/useLibrary";
import { computeStatistics } from "../utils/computeStatistics";
import { StatCard } from "../components/statistics/StatCard";
import { ChartCard } from "../components/statistics/ChartCard";
import { DonutBreakdown } from "../components/statistics/DonutBreakdown";
import { ActivityChart } from "../components/statistics/ActivityChart";
import { RankedBarList } from "../components/statistics/RankedBarList";
import { RatingDistributionChart } from "../components/statistics/RatingDistributionChart";

const Wrap = styled.div`
	overflow-y: auto;
`;

const Header = styled.div`
	display: flex;
	flex-direction: column;
	gap: 18px;
	padding: 28px 24px 20px;
	border-bottom: 1px solid var(--border);
`;

const PageHeader = styled.h1`
	display: flex;
	align-items: center;
	gap: 12px;
	font-size: 26px;
	font-weight: 800;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	color: var(--text);
`;

const EntryCount = styled.span`
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: 32px;
	height: 32px;
	padding: 0 10px;
	border-radius: 999px;
	background: var(--bg-4);
	font-size: 16px;
	font-weight: 600;
	letter-spacing: 0;
	text-transform: none;
	color: var(--text-dim);
`;

const Container = styled.div`
	display: flex;
	flex-direction: column;
	gap: 28px;
	padding: 16px 24px 24px;
`;

const OverviewGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(10, minmax(200px, 1fr));
	gap: 14px;
`;

const Group = styled.div`
	display: flex;
	flex-direction: column;
	gap: 14px;
`;

const GroupHeading = styled.h2`
	font-size: 13px;
	font-weight: 700;
	text-transform: uppercase;
	letter-spacing: 0.06em;
	color: var(--text-dimmer);
`;

const GroupGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
	gap: 14px;
`;

const CompositionGrid = styled.div`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(260px, 380px));
	justify-content: start;
	gap: 14px;
`;

const EmptyState = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 10px;
	padding: 80px 24px;
	color: var(--text-dimmer);
	text-align: center;
`;

const EmptyTitle = styled.span`
	font-size: 15px;
	font-weight: 600;
	color: var(--text-dim);
`;

const EmptyHint = styled.span`
	font-size: 13px;
`;

export const StatisticsView = () => {
	const { data: library } = useLibrary();
	const entries = useMemo(() => library?.entries ?? {}, [library]);
	const sections = useMemo(() => library?.sections ?? {}, [library]);
	const relations = useMemo(() => library?.relations ?? [], [library]);
	const stats = useMemo(() => computeStatistics(entries, sections, relations), [entries, sections, relations]);

	return (
		<Wrap>
			<Header>
				<PageHeader>
					<BarChart3 size={24} />
					Statistics
					<EntryCount>{stats.totalEntries}</EntryCount>
				</PageHeader>
			</Header>

			{stats.totalEntries === 0 ? (
				<EmptyState>
					<EmptyTitle>No entries yet</EmptyTitle>
					<EmptyHint>Add some entries to your library to see your statistics.</EmptyHint>
				</EmptyState>
			) : (
				<Container>
					<OverviewGrid>
						<StatCard icon={Library} label="Total entries" value={stats.totalEntries.toLocaleString()} color="var(--color-blue)" />
						<StatCard icon={BookOpen} label="Pages read" value={stats.totalPagesRead.toLocaleString()} color="var(--color-green)" />
						<StatCard icon={Star} label="Average rating" value={stats.averageRating != null ? stats.averageRating.toFixed(1) : "—"} color="var(--color-gold)" />
						<StatCard icon={Heart} label="Favorites" value={stats.favoritesCount.toLocaleString()} color="var(--color-purple)" />
						<StatCard icon={CheckCircle2} label="Rated" value={stats.ratedCount.toLocaleString()} color="var(--color-accent)" />
						<StatCard icon={Tags} label="Subjects tracked" value={stats.subjectCount.toLocaleString()} color="var(--color-purple)" />
						<StatCard icon={User} label="Authors tracked" value={stats.authorCount.toLocaleString()} color="var(--color-blue)" />
						<StatCard icon={Repeat} label="Rereads" value={stats.totalRereads.toLocaleString()} color="var(--color-green)" />
						<StatCard icon={Link2} label="Metadata synced" value={`${stats.metadataCoverage}%`} color="var(--color-accent)" />
					</OverviewGrid>

					<Group>
						<GroupHeading>Composition</GroupHeading>
						<CompositionGrid>
							<ChartCard title="Status Breakdown">
								<DonutBreakdown slices={stats.statusBreakdown} />
							</ChartCard>

							<ChartCard title="Media Type">
								<DonutBreakdown slices={stats.mediaTypeBreakdown} />
							</ChartCard>
						</CompositionGrid>

						<ChartCard title="Entries by Section">
							<RankedBarList items={stats.sectionBreakdown} color="var(--color-blue)" emptyLabel="No sections yet." />
						</ChartCard>
					</Group>

					<Group>
						<GroupHeading>Activity</GroupHeading>
						<ChartCard title="Entries Added vs. Finished — Last 12 Months">
							<ActivityChart months={stats.activityOverTime} />
						</ChartCard>
					</Group>

					<Group>
						<GroupHeading>Rankings</GroupHeading>
						<GroupGrid>
							<ChartCard title="Top Subjects">
								<RankedBarList items={stats.topSubjects} color="var(--color-purple)" emptyLabel="No subject data yet." />
							</ChartCard>

							<ChartCard title="Top Authors">
								<RankedBarList items={stats.topAuthors} color="var(--color-blue)" emptyLabel="No author data yet." />
							</ChartCard>

							<ChartCard title="Top Series">
								<RankedBarList items={stats.topSeries} color="var(--color-gold)" emptyLabel="No linked series yet." />
							</ChartCard>

							<ChartCard title="Most Reread">
								<RankedBarList items={stats.topRereads} color="var(--color-green)" emptyLabel="No rereads yet." />
							</ChartCard>
						</GroupGrid>
					</Group>

					<Group>
						<GroupHeading>Ratings</GroupHeading>
						<ChartCard title="Rating Distribution">
							<RatingDistributionChart buckets={stats.ratingDistribution} />
						</ChartCard>
					</Group>
				</Container>
			)}
		</Wrap>
	);
};
