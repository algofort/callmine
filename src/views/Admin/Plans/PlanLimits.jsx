'use client';
import { Input, Toggle } from '@/components/ui';
import { CALLING_LIMITS, CALLING_FEATURES } from '@/lib/plan-fields.mjs';

export default function PlanLimits({ values = {}, onChange, errors = {} }) {
    return <div className="space-y-5">
        <p className="text-xs text-neutral-500">These limits control the calling platform. Enter 0 to allow none; all limits are finite.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(CALLING_LIMITS).map(([key,field]) => <Input key={key} type="number" min={0} max={4294967295} step={1} required label={field.label} error={errors[key]} value={values[key] ?? field.value} onChange={e=>onChange(key,e.target.value === '' ? '' : Number(e.target.value))} />)}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(CALLING_FEATURES).map(([key,label])=><label key={key} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><Toggle checked={!!values[key]} onChange={value=>onChange(key,value)} /></label>)}
        </div>
    </div>;
}
