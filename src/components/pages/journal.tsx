import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Intro } from "@/components/cafe";
import { articles } from "../../../content/business";

export function JournalPage() {
  return (
    <div className="container">
      <Intro
        label="Notes from the table"
        title="A little food for thought."
        description="Stories of simple pleasures, familiar flavours and the moments we share. Sample editorial drafts, awaiting owner review."
      />
      <div className="page-content article-list">
        {articles.map((a) => (
          <article className="article-card" key={a.slug}>
            <span className="draft-label">SAMPLE DRAFT · {a.category.toUpperCase()}</span>
            <h2>{a.title}</h2>
            <p>{a.intro}</p>
            <Link to="/journal/$slug" params={{ slug: a.slug }} className="text-link">
              Read the draft <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
export function ArticlePage({ article }: { article: (typeof articles)[number] }) {
  return (
    <div className="container">
      <Intro label="Sample journal draft" title={article.title} description={article.intro} />
      <article className="page-content prose">
        <div className="notice">
          Sample draft for owner review. This is not a published account of the cafe’s history or
          practices.
        </div>
        <p>{article.body}</p>
        <h2>Make a moment of it.</h2>
        <p>Explore the Freehold menu and find a little inspiration for your next meal.</p>
        <Link to="/menu" className="text-link">
          Explore the menu <ArrowRight size={15} />
        </Link>
        <br />
        <Link to="/journal" className="text-link">
          Back to the journal
        </Link>
      </article>
    </div>
  );
}
