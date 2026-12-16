import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Lock,
  Search,
  Square,
} from 'lucide-react';
import {
  ACTION_LABELS,
  getAllRegisteredPermissionKeys,
  getModulePermissionKeys,
  MODULE_REGISTRY,
} from '@/src/rbac/moduleRegistry';
import { togglePermissionWithDependencies } from '@/src/rbac/permissions';

interface IndeterminateCheckboxProps {
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}

const IndeterminateCheckbox: React.FC<IndeterminateCheckboxProps> = ({
  checked,
  indeterminate,
  disabled,
  onChange,
  ariaLabel,
}) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate && !checked;
    }
  }, [indeterminate, checked]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={ariaLabel}
      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600 disabled:opacity-60 cursor-pointer"
    />
  );
};

interface PermissionMatrixProps {
  selectedPermissions: string[];
  onChange: (nextPermissions: string[]) => void;
  readOnly?: boolean;
  lockedReason?: string;
}

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  selectedPermissions,
  onChange,
  readOnly = false,
  lockedReason,
}) => {
  const [search, setSearch] = useState('');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    MODULE_REGISTRY.forEach((m) => {
      if (m.submodules.length > 0) initial[m.id] = true;
    });
    return initial;
  });

  const allKeys = useMemo(() => getAllRegisteredPermissionKeys(), []);
  const selectedSet = useMemo(() => new Set(selectedPermissions), [selectedPermissions]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MODULE_REGISTRY;
    return MODULE_REGISTRY.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.submodules.some((s) => s.name.toLowerCase().includes(q))
    );
  }, [search]);

  const toggleExpandAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    MODULE_REGISTRY.forEach((m) => {
      if (m.submodules.length > 0) next[m.id] = expand;
    });
    setExpandedModules(next);
  };

  const handleGlobalSelectAll = () => {
    if (readOnly) return;
    onChange(allKeys);
  };

  const handleGlobalDeselectAll = () => {
    if (readOnly) return;
    onChange([]);
  };

  const handleToggleModuleAll = (moduleId: string, enable: boolean) => {
    if (readOnly) return;
    const modKeys = getModulePermissionKeys(moduleId);
    const next = new Set(selectedPermissions);
    if (enable) {
      modKeys.forEach((k) => next.add(k));
    } else {
      modKeys.forEach((k) => next.delete(k));
    }
    onChange(Array.from(next));
  };

  const handleToggleSingle = (key: string, checked: boolean) => {
    if (readOnly) return;
    onChange(togglePermissionWithDependencies(selectedPermissions, key, checked));
  };

  return (
    <div className="space-y-4">
      {lockedReason && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-amber-900">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{lockedReason}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <div className="relative flex-1 min-w-[210px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search modules or submodules..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-brand-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 tabular-nums px-2">
            {selectedPermissions.length} / {allKeys.length} enabled
          </span>
          <button
            type="button"
            onClick={() => toggleExpandAll(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50"
          >
            <ChevronsUpDown className="w-3.5 h-3.5" /> Expand All
          </button>
          <button
            type="button"
            onClick={() => toggleExpandAll(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50"
          >
            <ChevronsDownUp className="w-3.5 h-3.5" /> Collapse All
          </button>
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={handleGlobalSelectAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-lime text-brand-dark font-semibold hover:bg-lime-hover"
              >
                <CheckSquare className="w-3.5 h-3.5 text-brand-lime" /> Select All
              </button>
              <button
                type="button"
                onClick={handleGlobalDeselectAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Square className="w-3.5 h-3.5" /> Deselect All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Module List */}
      <div className="space-y-3">
        {filteredModules.length === 0 ? (
          <div className="border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
            No modules match "{search}".
          </div>
        ) : (
          filteredModules.map((mod) => {
            const modKeys = getModulePermissionKeys(mod.id);
            const checkedCount = modKeys.filter((k) => selectedSet.has(k)).length;
            const allChecked = modKeys.length > 0 && checkedCount === modKeys.length;
            const someChecked = checkedCount > 0 && checkedCount < modKeys.length;
            const hasSubs = mod.submodules.length > 0;
            const isExpanded = Boolean(expandedModules[mod.id]);

            return (
              <div
                key={mod.id}
                className="border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                {/* Module Header */}
                <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {hasSubs ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                        }
                        aria-label={`Toggle ${mod.name} submodules`}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    ) : (
                      <span className="w-6" />
                    )}

                    <IndeterminateCheckbox
                      checked={allChecked}
                      indeterminate={someChecked}
                      disabled={readOnly}
                      onChange={(checked) => handleToggleModuleAll(mod.id, checked)}
                      ariaLabel={`Select all permissions for ${mod.name}`}
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{mod.name}</span>
                        <span className="text-[11px] font-mono text-slate-500">{mod.id}</span>
                        <span className="text-[11px] text-slate-500">· {mod.group}</span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-1">{mod.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs tabular-nums">
                    <span className="font-semibold text-slate-700">
                      {checkedCount} / {modKeys.length}
                    </span>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => handleToggleModuleAll(mod.id, !allChecked)}
                        className="px-2.5 py-1 rounded border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {allChecked ? 'Deselect Module' : 'Select Module'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Module Actions */}
                <div className="p-4 flex flex-wrap gap-3">
                  {mod.supportedActions.map((action) => {
                    const key = `${mod.id}.${action}`;
                    const checked = selectedSet.has(key);
                    return (
                      <label
                        key={key}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                          checked
                            ? 'border-brand-300 bg-brand-50/70 text-slate-900 font-semibold'
                            : 'border-slate-200 bg-white text-slate-600'
                        } ${readOnly ? 'cursor-default' : 'cursor-pointer hover:border-slate-300'}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={readOnly}
                          onChange={(e) => handleToggleSingle(key, e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600"
                        />
                        <span>{ACTION_LABELS[action]}</span>
                      </label>
                    );
                  })}
                </div>

                {/* Expandable Submodules */}
                {hasSubs && isExpanded && (
                  <div className="border-t border-slate-200 bg-slate-50/40 divide-y divide-slate-200/70">
                    {mod.submodules.map((sub) => (
                      <div key={sub.id} className="px-4 py-3 pl-12 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-xs font-bold text-slate-800">{sub.name}</span>
                            <span className="text-[11px] font-mono text-slate-500 ml-2">
                              {mod.id}.{sub.id}
                            </span>
                            <p className="text-[11px] text-slate-500">{sub.description}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {sub.supportedActions.map((action) => {
                            const key = `${mod.id}.${sub.id}.${action}`;
                            const checked = selectedSet.has(key);
                            return (
                              <label
                                key={key}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] ${
                                  checked
                                    ? 'border-brand-300 bg-white text-slate-900 font-semibold'
                                    : 'border-slate-200 bg-white text-slate-600'
                                } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={readOnly}
                                  onChange={(e) => handleToggleSingle(key, e.target.checked)}
                                  className="h-3.5 w-3.5 rounded border-slate-300 text-brand-600"
                                />
                                <span>{ACTION_LABELS[action]}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
