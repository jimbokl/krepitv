/* tslint:disable */
/* eslint-disable */

export function aspect_ratio_plan_json(format: string): string;

export function build_installation_kit_json(input_json: string): string;

export function calculate_tv_no_signal_json(source: string, tv_menu_visible: string, source_powered: string, input_matches: string, cable_connected: string, receiver_menu_visible: string): string;

export function connection_helper_json(task: string, first: string, second: string, third: string): string;

export function height_plan_json(diagonal_inches: number, eye_height_cm: number, viewing_distance_cm: number, viewing_angle_deg: number, furniture_height_cm: number, requested_clearance_cm: number): string;

export function match_mounts_json(tv_weight_kg: number, diagonal_inches: number, vesa_width_mm: number, vesa_height_mm: number, requested_mechanism: string, mounts_json: string): string;

export function monitor_mount_plan_json(input_json: string): string;

export function mounting_map_json(diagonal_inches: number, eye_height_cm: number, viewing_distance_cm: number, viewing_angle_deg: number, furniture_height_cm: number, requested_clearance_cm: number, vesa_vertical_offset_cm: number, wall_plate_offset_cm: number): string;

export function phone_tv_connection_plan_json(phone: string, tv: string, goal: string, connector: string, same_network: string, hdmi: string, android_video_output: string): string;

export function rail_overhang_mm(body: string, rail: string): string;

export function subtitle_help_plan_json(input_json: string): string;

export function tilt_angle_plan_json(diagonal_inches: number, screen_center_height_cm: number, eye_height_cm: number, viewing_distance_cm: number, maximum_down_tilt_degrees: number, maximum_up_tilt_degrees: number): string;

export function turn_clearance_plan_json(tv_width_cm: number, vesa_offset_cm: number, target_angle_degrees: number, available_extension_cm: number, safety_clearance_cm: number): string;

export function tv_dimensions_plan_json(mode: string, primary: number, secondary: number, clearance_cm: number, exact_case_width_cm: number, exact_case_height_cm: number): string;

export function tv_energy_plan_json(active_power_w: number, hours_per_day: number, standby_power_w: number, tariff_rub_per_kwh?: number | null): string;

export function tv_traffic_task_plan_json(task: string, primary: string, secondary: string, tertiary: string, detail: string): string;

export function tv_zone_socket_plan_json(diagonal_inches: number, screen_center_height_cm: number, plate_width_cm: number, plate_height_cm: number, plate_horizontal_offset_cm: number, plate_vertical_offset_cm: number, socket_width_cm: number, socket_height_cm: number, socket_horizontal_offset_cm: number, socket_vertical_offset_cm: number, service_margin_cm: number, required_depth_cm: number, wall_clearance_cm: number, powered_devices: number, spare_power_modules: number, ethernet_modules: number, antenna_modules: number): string;

export function vesa_match_plan_json(measured_width: number, measured_height: number, measurement_unit: string, mount_spec: string): string;

export function vesa_screw_length_plan_json(engagement_min_mm: number | null | undefined, engagement_max_mm: number | null | undefined, bracket_plate_thickness_mm: number, washer_stack_thickness_mm: number, required_spacer_thickness_mm: number): string;

export function viewing_geometry_json(mode: string, value: number, horizontal_angle_deg: number): string;

export function wall_scene_plan_json(diagonal_inches: number, screen_width_cm: number, screen_height_cm: number, wall_width_cm: number, wall_height_cm: number, screen_center_x_cm: number, screen_center_y_cm: number, furniture_width_cm: number, furniture_height_cm: number, eye_line_height_cm: number): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly aspect_ratio_plan_json: (a: number, b: number, c: number) => void;
    readonly build_installation_kit_json: (a: number, b: number, c: number) => void;
    readonly calculate_tv_no_signal_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number) => void;
    readonly connection_helper_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => void;
    readonly height_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly match_mounts_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => void;
    readonly monitor_mount_plan_json: (a: number, b: number, c: number) => void;
    readonly mounting_map_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => void;
    readonly phone_tv_connection_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number) => void;
    readonly rail_overhang_mm: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly subtitle_help_plan_json: (a: number, b: number, c: number) => void;
    readonly tilt_angle_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly turn_clearance_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly tv_dimensions_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => void;
    readonly tv_energy_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly tv_traffic_task_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => void;
    readonly tv_zone_socket_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: number, p: number, q: number, r: number) => void;
    readonly vesa_match_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly vesa_screw_length_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => void;
    readonly viewing_geometry_json: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly wall_scene_plan_json: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => void;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
