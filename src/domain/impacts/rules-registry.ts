import { rule as rentaDeclarar } from "./rules/renta-declarar";
import { rule as rentaTabla } from "./rules/renta-tabla";
import { rule as rentaExenta } from "./rules/renta-exenta";
import { rule as salud } from "./rules/salud";
import { rule as cuota } from "./rules/cuota-monetaria";
import { rule as aportes } from "./rules/aportes";
import { rule as sobretasa } from "./rules/sobretasa";
import type { Rule } from "./rules/common";

export const RULES: Rule[] = [rentaDeclarar, rentaTabla, rentaExenta, salud, cuota, aportes, sobretasa];

export function getRule(ruleId: string): Rule | undefined {
  return RULES.find((r) => r.meta.ruleId === ruleId);
}
