import { useEffect, useState } from 'react';
import { Briefcase, ChevronLeft, ChevronRight, Search, Tag, Users } from 'lucide-react';
import { ScrollReveal, Card, Badge, Loader, Drawer } from '../../components/ui';
import { useGetProject } from '../../api/project';
import ProjectDetails from '../admin/Project/ProjectDetails';

const PAGE_SIZE = 6;
const SEARCH_DEBOUNCE_MS = 350;

const STATUS_FILTERS = ['All', 'Planning', 'Active', 'Ongoing', 'Completed'];

const getProjectImages = (project) =>
  (project?.images ?? [])
    .map((image) => (typeof image === 'string' ? image : image?.url))
    .filter(Boolean);

const useDebouncedValue = (value, delay = SEARCH_DEBOUNCE_MS) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
};

const scrollToTop = () => {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

const getPageNumbers = (currentPage, totalPages) => {
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  return [...pages]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);
};

const Pagination = ({ page, pagination, onPageChange }) => {
  const totalPages = Number(pagination?.totalPages) || 1;
  const total = pagination?.total;
  const pageNumbers = getPageNumbers(page, totalPages);

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Projects pagination"
      className="mt-16 flex flex-col items-center justify-between gap-5 border-t border-gray-200 pt-8 sm:flex-row"
    >
      <p className="m-0 text-sm font-medium text-gray-600">
        Page <span className="font-bold text-gray-900">{page}</span> of{' '}
        <span className="font-bold text-gray-900">{totalPages}</span>
        {total != null && <span> · {total} projects</span>}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="inline-flex h-10 items-center gap-1 rounded-full border border-gray-300 px-3 text-sm font-semibold text-gray-700 transition hover:border-primary-600 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={18} />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pageNumbers.map((number, index) => {
          const previousNumber = pageNumbers[index - 1];
          const hasGap = index > 0 && number - previousNumber > 1;

          return (
            <span key={number} className="contents">
              {hasGap && (
                <span aria-hidden="true" className="px-1 text-gray-400">
                  …
                </span>
              )}

              <button
                type="button"
                aria-label={`Go to page ${number}`}
                aria-current={page === number ? 'page' : undefined}
                onClick={() => onPageChange(number)}
                className={`h-10 min-w-10 rounded-full px-3 text-sm font-bold transition ${
                  page === number
                    ? 'bg-primary-800 text-white'
                    : 'border border-gray-200 text-gray-600 hover:border-primary-500 hover:text-primary-800'
                }`}
              >
                {number}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="inline-flex h-10 items-center gap-1 rounded-full border border-gray-300 px-3 text-sm font-semibold text-gray-700 transition hover:border-primary-600 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={18} />
        </button>
      </div>
    </nav>
  );
};

const Projects = () => {
  const [searchInput, setSearchInput] = useState('');
  const search = useDebouncedValue(searchInput);
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState(null);

  const { data: response, isPending, isError } = useGetProject({
    params: {
      page,
      limit: PAGE_SIZE,
      search,
      status: filter === 'All' ? undefined : filter,
    },
  });

  const projects = response?.data?.projects ?? [];
  const pagination = response?.data?.pagination ?? {};

  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const changePage = (nextPage) => {
    const totalPages = Number(pagination?.totalPages) || 1;
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
    scrollToTop();
  };

  const closeDrawer = () => setSelectedProject(null);

  return (
    <div>
      <section className="relative overflow-hidden bg-primary-900">
        <div className="absolute -right-40 -top-40 w-[520px] h-[520px] rounded-full bg-primary-700/50 blur-3xl" aria-hidden="true" />
        <div className="container-main relative py-20 md:py-28">
          <ScrollReveal className="max-w-[760px]">
            <span className="eyebrow text-accent-300 mb-6"><span className="h-px w-8 bg-accent-300" />Our impact</span>
            <h1 className="font-serif text-4xl md:text-6xl text-white leading-[1.05] mb-6">Projects</h1>
            <p className="text-lg text-white/70 leading-relaxed max-w-[620px] m-0">
              Concrete actions creating real change in our communities.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-main">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 mb-12">
            <div className="relative w-full lg:max-w-[380px]">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search projects..."
                aria-label="Search projects"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full h-12 pl-11 pr-4 border border-gray-300 rounded-xl bg-white text-[15px] text-gray-900 focus:outline-none focus:border-primary-600 focus:shadow-[0_0_0_4px_rgba(23,96,63,0.12)] transition-all placeholder:text-gray-400"
              />
            </div>
            <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter projects by status">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={filter === s}
                  className={`h-10 px-5 border rounded-full text-sm font-semibold cursor-pointer transition-colors ${filter === s ? "bg-primary-800 text-white border-primary-800" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:text-gray-900"}`}
                  onClick={() => setFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {isError ? (
            <div className="text-center py-20 px-6 rounded-[20px] border border-dashed border-gray-300 bg-gray-50">
              <span className="grid place-items-center w-14 h-14 mx-auto mb-5 rounded-full bg-white text-primary-300 border border-gray-200">
                <Briefcase size={24} strokeWidth={1.75} />
              </span>
              <h3 className="font-serif text-2xl text-gray-900 mb-2">We couldn't load projects</h3>
              <p className="text-[15px] text-gray-600 m-0">
                Something went wrong. Please try again later.
              </p>
            </div>
          ) : isPending ? (
            <Loader.CardSkeleton count={PAGE_SIZE} />
          ) : projects.length === 0 ? (
            <div className="text-center py-20 px-6 rounded-[20px] border border-dashed border-gray-300 bg-gray-50">
              <span className="grid place-items-center w-14 h-14 mx-auto mb-5 rounded-full bg-white text-primary-300 border border-gray-200">
                <Briefcase size={24} strokeWidth={1.75} />
              </span>
              <h3 className="font-serif text-2xl text-gray-900 mb-2">No projects found</h3>
              <p className="text-[15px] text-gray-600 m-0">
                Try adjusting your search or filter.
              </p>
            </div>
          ) : (
            <>
              <ScrollReveal
                animation="stagger-children"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {projects.map((p) => {
                  const cover = getProjectImages(p)[0];
                  return (
                    <Card
                      key={p._id}
                      variant="elevated"
                      className="h-full cursor-pointer"
                      onClick={() => setSelectedProject(p)}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-primary-50 to-primary-100">
                        {cover ? (
                          <img
                            src={cover}
                            alt={p.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-[1.04]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-primary-300">
                            <Briefcase size={40} strokeWidth={1.5} />
                          </div>
                        )}
                      </div>
                      <Card.Body>
                        <div className="mb-4">
                          <Badge.Status status={p.status} />
                        </div>
                        <Card.Title>{p.title}</Card.Title>
                        <Card.Text className="line-clamp-3">{p.description}</Card.Text>
                        <Card.Meta>
                          <Card.MetaItem icon={Users}>
                            {p?.targetBeneficiaries != null
                              ? `${Number(p.targetBeneficiaries).toLocaleString()} target`
                              : '—'}
                          </Card.MetaItem>
                          <Card.MetaItem icon={Tag}>{p?.category}</Card.MetaItem>
                        </Card.Meta>
                      </Card.Body>
                    </Card>
                  );
                })}
              </ScrollReveal>

              <Pagination page={page} pagination={pagination} onPageChange={changePage} />
            </>
          )}
        </div>
      </section>

      <Drawer
        isOpen={Boolean(selectedProject)}
        onClose={closeDrawer}
        destroyOnClose
        title={
          <div className="pr-6">
            <h2 className="m-0 font-serif text-xl text-gray-900">Project details</h2>
            <p className="mt-1 mb-0 text-[13px] leading-relaxed text-gray-500">
              {selectedProject?.title || 'Project overview'}
            </p>
          </div>
        }
        position="right"
        width={680}
      >
        <ProjectDetails project={selectedProject} onClose={closeDrawer} />
      </Drawer>
    </div>
  );
};

export default Projects;
