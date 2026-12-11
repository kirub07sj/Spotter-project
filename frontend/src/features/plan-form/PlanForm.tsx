import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import type { PlanInputs } from '../../api/hooks';
import { formatInt, parseLoad } from '../../lib/format';
import { Spinner } from '../../lib/ui/Spinner';
import { DateTimePicker } from './DateTimePicker';
import { GeocoderInput } from './GeocoderInput';
import { nextHourLocal, planFormSchema, toPlanInputs, type PlanFormValues } from './schema';

interface Props {
  onSubmit: (inputs: PlanInputs) => void;
  loading: boolean;
  initial?: Partial<PlanFormValues>;
}

const INTERVALS = ['10', '25', '50'] as const;

export function PlanForm({ onSubmit, loading, initial }: Props) {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    mode: 'onChange',
    defaultValues: {
      origin: null,
      destination: null,
      departure: nextHourLocal(),
      load: '42,000',
      interval: '25',
      scenario: 'off',
      ...initial,
    },
  });

  return (
    <form
      className="space-y-3"
      noValidate
      aria-label="Plan a trip"
      onSubmit={handleSubmit((v) => onSubmit(toPlanInputs(v)))}
    >
      <Controller
        control={control}
        name="origin"
        render={({ field }) => (
          <GeocoderInput
            label="Origin"
            placeholder="City or address"
            value={field.value}
            onChange={field.onChange}
            error={errors.origin?.message}
            autoFocus
          />
        )}
      />
      <Controller
        control={control}
        name="destination"
        render={({ field }) => (
          <GeocoderInput
            label="Destination"
            placeholder="City or address"
            value={field.value}
            onChange={field.onChange}
            error={errors.destination?.message}
          />
        )}
      />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="departure" className="mb-1 block text-xs font-medium text-neutral-300">
            Departure
          </label>
          <Controller
            control={control}
            name="departure"
            render={({ field }) => (
              <DateTimePicker
                value={field.value}
                onChange={field.onChange}
                error={errors.departure?.message}
                disabled={loading}
              />
            )}
          />
        </div>
        <div>
          <label htmlFor="load" className="mb-1 block text-xs font-medium text-neutral-300">
            Load (lb)
          </label>
          <input
            id="load"
            inputMode="numeric"
            className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder-neutral-400 shadow-sm focus:border-white/40 focus:bg-black/30 focus:outline-none focus:ring-1 focus:ring-white/20"
            aria-invalid={Boolean(errors.load)}
            aria-describedby={errors.load ? 'trip-error' : undefined}
            {...register('load', {
              onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
                const n = parseLoad(e.target.value);
                if (n !== null) setValue('load', formatInt(n), { shouldValidate: true });
              },
            })}
          />
        </div>
      </div>
      {(errors.departure || errors.load) && (
        <p id="trip-error" role="alert" className="text-xs text-rose-400">
          {errors.departure?.message ?? errors.load?.message}
        </p>
      )}
      <fieldset>
        <legend className="mb-1 block text-xs font-medium text-neutral-300">
          Checkpoint every
        </legend>
        <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-black/25 text-sm shadow-sm">
          {INTERVALS.map((n) => (
            <label key={n} className="relative cursor-pointer text-center">
              <input type="radio" value={n} className="peer sr-only" {...register('interval')} />
              <span className="block py-1.5 text-neutral-300 transition-colors peer-checked:bg-white peer-checked:font-semibold peer-checked:text-neutral-950 peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-white/50">
                {n} mi
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <details className="rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 text-sm shadow-sm">
        <summary className="cursor-pointer text-xs font-medium text-neutral-200 transition-colors hover:text-white">
          Demo: simulated weather
        </summary>
        <label htmlFor="scenario" className="sr-only">
          Simulated weather scenario
        </label>
        <select
          id="scenario"
          className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900/95 px-3 py-2 text-sm text-white shadow-sm [color-scheme:dark] focus:border-white/40 focus:ring-1 focus:ring-white/20"
          {...register('scenario')}
        >
          <option value="off">Off (real forecast)</option>
          <option value="winter_storm">Winter storm</option>
          <option value="high_wind">High wind</option>
        </select>
        <p className="mt-1 text-xs text-neutral-400">
          Overlays a synthetic storm on the forecast so every risk level can be shown.
        </p>
      </details>
      <button
        type="submit"
        disabled={!isValid || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 shadow-lg shadow-black/25 transition-all hover:bg-neutral-200 disabled:cursor-not-allowed disabled:bg-black/65 disabled:text-neutral-400 disabled:shadow-none"
      >
        {loading && <Spinner />}
        {loading ? 'Planning…' : 'Plan route'}
      </button>
    </form>
  );
}
