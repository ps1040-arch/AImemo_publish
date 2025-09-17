import { relations } from "drizzle-orm/relations";
import { notes, summaries } from "./schema";

export const summariesRelations = relations(summaries, ({one}) => ({
	note: one(notes, {
		fields: [summaries.noteId],
		references: [notes.id]
	}),
}));

export const notesRelations = relations(notes, ({many}) => ({
	summaries: many(summaries),
}));