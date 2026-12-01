/**
 * Configuration resolution.
 *
 * The Loader validates the row's `Config` schema before activation, so this
 * module only has to apply the same defaults for direct callers (tests, and
 * the Client half's fallback when it cannot reach the Host). Values are
 * clamped, not rejected: a hand-edited patch must never keep the panel from
 * rendering.
 * @module dsh-plugin-status-board/shared/config
 */
import { type CollapseMode, type ResolvedStatusBoardConfig, type StatusBoardConfig } from './types.ts';
/** Hard bounds used by both the schema and the resolver. */
export declare const CONFIG_LIMITS: {
    readonly recentWindowHours: {
        readonly min: 1;
        readonly max: 720;
    };
    readonly maxRecent: {
        readonly min: 1;
        readonly max: 200;
    };
};
/** Defaults documented in README.md and used when a field is absent. */
export declare const CONFIG_DEFAULTS: {
    readonly recentWindowHours: 168;
    readonly maxRecent: 20;
    readonly defaultCollapsed: CollapseMode;
    readonly showEmptyBuckets: true;
};
/** Whether `value` names a board, `none`, or `all`. */
export declare function isCollapseMode(value: unknown): value is CollapseMode;
/**
 * Apply defaults and bounds to a raw configuration object.
 *
 * @param raw - the row's `config` (may be `undefined` when the Loader supplies
 *   no configuration at all).
 * @returns a complete, immutable configuration.
 */
export declare function resolveConfig(raw?: StatusBoardConfig | null): ResolvedStatusBoardConfig;
