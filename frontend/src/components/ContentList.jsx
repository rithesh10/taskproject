import React from 'react';

function dateLabel(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function ContentList({ contents, onEdit, onDelete, onShare }) {
  if (!contents.length) {
    return <div className="rounded-lg border border-dashed border-stone-300 px-6 py-14 text-center">
      <p className="font-medium">No content yet</p><p className="mt-1 text-sm text-stone-500">Create a note or paste to get started.</p>
    </div>;
  }

  return <div className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
    {contents.map((content) => (
      <article key={content.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2 className="truncate font-medium">{content.title}</h2>
          <p className="mt-1 text-xs text-stone-500">
            Created {dateLabel(content.createdAt)} · {content.sharable ? 'Shareable' : 'Private'}
            {content.viewLimit ? ` · ${content.viewCount} / ${content.viewLimit} views` : ''}
            {content.expiresAt ? ` · Expires ${dateLabel(content.expiresAt)}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4 text-sm">
          {content.sharable && <button onClick={() => onShare(content)} className="font-medium text-stone-700 hover:text-black">Share link</button>}
          <button onClick={() => onEdit(content)} className="text-stone-500 hover:text-black">Edit</button>
          <button onClick={() => onDelete(content)} className="text-stone-500 hover:text-red-700">Delete</button>
        </div>
      </article>
    ))}
  </div>;
}
