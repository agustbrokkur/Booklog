import { type Request, type Response, Router } from "express";
import type { SeriesEntries, UpdateSeries } from "../models/series.model.ts";
import { isValidId, validateSeriesEntries, validateUpdateSeries } from "../utils/validators.ts";
import { asSeriesId } from "../models/ids.ts";
import { handleError } from "../utils/errorUtils.ts";
import { readLibraryData, writeLibraryData } from "../utils/fileUtils.ts";

const seriesRouter = Router();

// GET /api/library/series
// list all series
seriesRouter.get("/", (_: Request, res: Response) => {
    try {
        const data = readLibraryData();
        const series = Object.values(data.series);

        res.status(200).json(series);
    } catch (error: unknown) {
        handleError(res, error, "Error fetching series");
    }
});

// GET /api/library/series/:id
// Get series
seriesRouter.get("/:id", (req: Request<{ id: string }>, res: Response) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid series id"
            });
        }

        const data = readLibraryData();
        const series = data.series[asSeriesId(id)];

        if (!series) {
            return res.status(404).json({
                message: `Series id "${id}" not found`
            });
        }

        res.status(200).json(series);
    } catch (error: unknown) {
        handleError(res, error, "Error fetching series");
    }
});

// PUT /api/library/series/:id
// Update series title/cover
seriesRouter.put("/:id", (req: Request<{ id: string }, any, UpdateSeries>, res: Response) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid series id"
            });
        }

        const updatedSeries = req.body;
        const validated = validateUpdateSeries(updatedSeries);
        if (validated) {
            return res.status(400).json({
                message: validated
            });
        }

        const data = readLibraryData();
        const existingSeries = data.series[asSeriesId(id)];

        if (!existingSeries) {
            return res.status(404).json({
                message: `Series id "${id}" not found`
            });
        }

        if (Object.values(data.series).some(s => s.id !== id && s.title.toLowerCase() === updatedSeries.title.toLowerCase())) {
            return res.status(400).json({
                message: `Series "${updatedSeries.title}" already exists`
            });
        }

        const oldSeriesTitle = existingSeries.title;
        const newSeriesTitle = updatedSeries.title;

        existingSeries.title = newSeriesTitle;
        existingSeries.coverUrl = updatedSeries.coverUrl;
        writeLibraryData(data);

        const returnMessage = oldSeriesTitle === newSeriesTitle
            ? `Updated series ${newSeriesTitle}`
            : `Updated series ${oldSeriesTitle} (previously "${newSeriesTitle}")`;

        res.status(200).json({
            message: returnMessage,
            ok: true,
        });
    } catch (error: unknown) {
        handleError(res, error, "Error renaming series");
    }
});

// DELETE /api/library/series/:id
// Delete series
seriesRouter.delete("/:id", (req: Request<{ id: string }>, res: Response) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid series id"
            });
        }

        const data = readLibraryData();
        const existingSeries = data.series[asSeriesId(id)];

        if (!existingSeries) {
            return res.status(404).json({
                message: `Series id "${id}" not found`
            });
        }

        delete data.series[asSeriesId(id)];
        writeLibraryData(data);

        res.status(200).json({
            message: `Series "${existingSeries.title}" (${existingSeries.id}) was deleted`,
            ok: true,
        });
    } catch (error: unknown) {
        handleError(res, error, "Error deleting series");
    }
});

// PUT /api/library/series/:id/entries
// reorder entries within a series
seriesRouter.put("/:id/entries", (req: Request<{ id: string }, any, SeriesEntries>, res: Response) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({
                message: "Invalid series id"
            });
        }

        const seriesEntries = req.body;
        const validated = validateSeriesEntries(seriesEntries.entryIds);
        if (validated) {
            return res.status(400).json({
                message: validated
            });
        }

        const data = readLibraryData();
        const existingSeries = data.series[asSeriesId(id)];

        if (!existingSeries) {
            return res.status(404).json({
                message: `Series id "${id}" not found`
            });
        }

        existingSeries.entryIds = [...new Set(seriesEntries.entryIds)];
        writeLibraryData(data);

        res.status(200).json(existingSeries.entryIds);
    } catch (error: unknown) {
        handleError(res, error, "Error reordering series entries");
    }
});

export { seriesRouter };
