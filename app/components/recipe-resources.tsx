import { agents, resourceRegistry, type ResourceId } from "@/lib/catalog/resources";

const compactStars = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function ResourceCard({ id, optional }: { id: ResourceId; optional: boolean }) {
  const resource = resourceRegistry[id];
  return (
    <li className="resource-card">
      <div className="resource-meta">
        <span className="role-badge">{resource.kind}</span>
        {resource.badge && <span className="role-badge badge-highlight">{resource.badge}</span>}
        {optional && <span className="role-badge">Optional</span>}
      </div>
      <h3><a href={resource.url}>{resource.name}</a></h3>
      <p>{resource.role}</p>
      {resource.setup && <p className="resource-note">{resource.setup}</p>}
      {resource.documentedAgents && (
        <p className="resource-note">Upstream documents {resource.documentedAgents.map((agent) => agents[agent].name).join(", ")}.</p>
      )}
      {resource.license && <p className="resource-note">License · {resource.license}</p>}
      {resource.githubStars && (
        <p className="resource-note" title="Checked 22 November 2026">
          {compactStars.format(resource.githubStars)} GitHub stars{resource.kind === "Skill" ? " on the source repository" : ""}
        </p>
      )}
      {resource.setupUrl && <a className="setup-link" href={resource.setupUrl}>Setup guide for {resource.name}</a>}
    </li>
  );
}

export function RecipeResources({ resources, boosters }: { resources: readonly ResourceId[]; boosters: readonly ResourceId[] }) {
  return (
    <section className="detail-resources" aria-labelledby="resources-heading">
      <div className="section-heading">
        <h2 id="resources-heading">Recipe resources</h2>
        <p>Source, setup, and compatibility details.</p>
      </div>
      <ul className="resource-cards" role="list">
        {resources.map((id) => <ResourceCard key={id} id={id} optional={false} />)}
        {boosters.map((id) => <ResourceCard key={id} id={id} optional />)}
      </ul>
    </section>
  );
}
