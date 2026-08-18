import React, { useState, useEffect, useMemo } from "react";
import { Modal, message, Tooltip } from "antd";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  CheckCircleFilled,
  DollarOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  EditOutlined,
  InfoCircleOutlined,
  GiftOutlined,
  RiseOutlined,
  FallOutlined,
  CloseOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";

/**
 * CompleteCollaborationModal
 * -------------------------------------------------------------
 * A reusable, modular modal component that allows brands to:
 * 1. Specify the final price/payout for an influencer collaboration.
 * 2. Add optional completion/feedback notes.
 * 3. Mark the collaboration as "completed" (or update existing final price).
 *
 * Designed to be easily extensible for developers (e.g., adding platform fees,
 * tax deductions, escrow releases, or milestone breakdowns).
 *
 * @param {boolean} isOpen - Whether the modal is visible
 * @param {function} onClose - Callback triggered when modal closes
 * @param {object} collaboration - The target collaboration object
 * @param {function} onSuccess - Callback triggered with updated collaboration data
 * @param {boolean} isEditingCompleted - True if editing an already-completed contract
 */
export default function CompleteCollaborationModal({
  isOpen,
  onClose,
  collaboration,
  onSuccess,
  isEditingCompleted = false,
}) {
  // Extract initial values
  const initialAgreed = useMemo(() => {
    if (!collaboration) return 0;
    return Number(collaboration.agreedAmount || 0);
  }, [collaboration]);

  const initialFinal = useMemo(() => {
    if (!collaboration) return initialAgreed;
    if (collaboration.finalAmount !== undefined && collaboration.finalAmount !== null) {
      return Number(collaboration.finalAmount);
    }
    return initialAgreed;
  }, [collaboration, initialAgreed]);

  // Form State
  const [finalPrice, setFinalPrice] = useState(initialFinal);
  const [completionNotes, setCompletionNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sync state on open/collaboration change
  useEffect(() => {
    if (isOpen && collaboration) {
      const price =
        collaboration.finalAmount !== undefined && collaboration.finalAmount !== null
          ? Number(collaboration.finalAmount)
          : Number(collaboration.agreedAmount || 0);
      setFinalPrice(price);
      setCompletionNotes(collaboration.completionNotes || "");
      setErrorMsg("");
    }
  }, [isOpen, collaboration]);

  // Calculate Price Delta / Bonus comparison
  const priceDiff = useMemo(() => {
    const numericFinal = Number(finalPrice) || 0;
    return numericFinal - initialAgreed;
  }, [finalPrice, initialAgreed]);

  const percentageDiff = useMemo(() => {
    if (initialAgreed <= 0) return 0;
    return Math.round((priceDiff / initialAgreed) * 100);
  }, [priceDiff, initialAgreed]);

  // Quick Bonus suggestions (easy for devs to configure or pass via props)
  const bonusOptions = [
    { label: "+$25", value: 25 },
    { label: "+$50", value: 50 },
    { label: "+$100", value: 100 },
    { label: "+$200", value: 200 },
  ];

  const handleApplyBonus = (bonusAmount) => {
    setFinalPrice((prev) => Math.max(0, (Number(prev) || initialAgreed) + bonusAmount));
  };

  const handleResetToAgreed = () => {
    setFinalPrice(initialAgreed);
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    const numericPrice = Number(finalPrice);
    if (isNaN(numericPrice) || numericPrice < 0) {
      setErrorMsg("Please enter a valid non-negative final price.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const collabId = collaboration._id || collaboration.id;
      
      // Update collaboration status and final price
      const payload = {
        status: "completed",
        finalAmount: numericPrice,
        completionNotes: completionNotes.trim(),
      };

      const res = await axios.patch(
        API_PATHS.COLLABORATION.UPDATE_STATUS(collabId),
        payload,
        { withCredentials: true }
      );

      if (res.data?.success) {
        message.success(
          isEditingCompleted
            ? "Final price updated successfully!"
            : "Collaboration marked as completed with final price!"
        );
        if (onSuccess) {
          onSuccess(res.data.data || { ...collaboration, ...payload, completedAt: new Date() });
        }
        onClose();
      } else {
        setErrorMsg(res.data?.message || "Failed to finalize collaboration.");
      }
    } catch (err) {
      console.error("Error finalizing collaboration price:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "An error occurred while saving the final price. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!collaboration) return null;

  const influencer = collaboration.influencerId || {};
  const influencerName = influencer.name || "Influencer Creator";
  const campaign = collaboration.campaignId || {};
  const campaignName = campaign.name || campaign.title || "Campaign Deal";

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={null}
      centered
      width={560}
      closable={false}
      destroyOnClose
      bodyStyle={{ padding: 0 }}
      modalRender={(modal) => (
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100 font-sans">
          {modal}
        </div>
      )}
    >
      {/* Header with gradient accent */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white p-6 sm:p-7">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-rose-500 to-emerald-400" />
        
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer text-xs"
        >
          <CloseOutlined />
        </button>

        <div className="flex items-center gap-3.5 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-red-600/30 shrink-0">
            <DollarOutlined />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-400">
              {isEditingCompleted ? "Contract Finalized" : "Completion Milestone"}
            </span>
            <h3 className="text-lg sm:text-xl font-black tracking-tight text-white">
              {isEditingCompleted ? "Adjust Final Collaboration Price" : "Specify Final Price & Complete Deal"}
            </h3>
          </div>
        </div>

        {/* Creator & Campaign Context Pill */}
        <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Creator:</span>
            <span className="font-bold text-slate-200">{influencerName}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Campaign:</span>
            <span className="font-bold text-slate-200 truncate max-w-[200px]">
              {campaignName}
            </span>
          </div>
        </div>
      </div>

      {/* Modal Form Body */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-6">
        {/* Error Notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5">
            <span className="text-rose-600 font-bold text-sm">⚠️</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Price Specification Card */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/90 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <span>Final Agreed Payout Amount</span>
              <Tooltip title="The final dollar amount that the creator is entitled to receive upon payment release.">
                <InfoCircleOutlined className="text-slate-400 cursor-pointer text-xs" />
              </Tooltip>
            </label>

            <span className="text-[11px] font-semibold text-slate-500">
              Initial Agreed: <strong className="text-slate-900">${initialAgreed.toLocaleString()}</strong>
            </span>
          </div>

          {/* Main Price Input */}
          <div className="relative flex items-center">
            <span className="absolute left-4 text-xl font-black text-slate-400 pointer-events-none">
              $
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={finalPrice}
              onChange={(e) => setFinalPrice(e.target.value)}
              placeholder="0.00"
              className="w-full pl-9 pr-4 py-3.5 bg-white border-2 border-slate-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 rounded-2xl text-2xl font-black text-slate-950 placeholder-slate-300 transition-all outline-none"
            />
          </div>

          {/* Quick Bonus / Adjustment Buttons */}
          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] uppercase font-bold text-slate-400 mr-1 flex items-center gap-1">
                <GiftOutlined className="text-rose-500" /> Bonus:
              </span>
              {bonusOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleApplyBonus(opt.value)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 hover:bg-rose-50/50 transition-all shadow-2xs cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {Number(finalPrice) !== initialAgreed && (
              <button
                type="button"
                onClick={handleResetToAgreed}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 underline transition-colors cursor-pointer"
              >
                Reset to Agreed (${initialAgreed})
              </button>
            )}
          </div>

          {/* Price Difference Indicator Badge */}
          {priceDiff !== 0 ? (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between border ${
                priceDiff > 0
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {priceDiff > 0 ? (
                  <>
                    <RiseOutlined className="text-emerald-600 text-sm" />
                    <span>
                      Bonus added: <strong>+${priceDiff.toLocaleString()}</strong> ({percentageDiff}% increase)
                    </span>
                  </>
                ) : (
                  <>
                    <FallOutlined className="text-amber-600 text-sm" />
                    <span>
                      Adjustment applied: <strong>-${Math.abs(priceDiff).toLocaleString()}</strong> ({percentageDiff}% decrease)
                    </span>
                  </>
                )}
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold">
                {priceDiff > 0 ? "Above Agreed" : "Under Agreed"}
              </span>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
              <CheckCircleFilled className="text-emerald-500 text-xs shrink-0" />
              <span>Matches initial contract agreed price exactly (${initialAgreed.toLocaleString()}).</span>
            </div>
          )}
        </div>

        {/* Completion Feedback & Notes */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
            Completion Notes & Creator Feedback (Optional)
          </label>
          <textarea
            rows={3}
            value={completionNotes}
            onChange={(e) => setCompletionNotes(e.target.value)}
            placeholder="Add internal notes, performance remarks, or bonus rationale (e.g. 'Bonus granted for exceptional engagement & on-time delivery')..."
            className="w-full p-3.5 bg-white border border-slate-200 focus:border-red-500 focus:ring-4 focus:ring-red-500/10 rounded-2xl text-xs font-medium text-slate-900 placeholder-slate-400 transition-all outline-none resize-none shadow-2xs"
          />
        </div>

        {/* Guarantee / Safe terms note */}
        <div className="flex items-start gap-2.5 text-[11px] text-slate-500 font-medium leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-slate-100">
          <SafetyCertificateOutlined className="text-emerald-600 text-sm mt-0.5 shrink-0" />
          <span>
            Setting this final price confirms that deliverables have been fulfilled according to requirements. 
            Payment can be released now or scheduled from your Payments dashboard.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving Final Price...</span>
              </>
            ) : (
              <>
                <CheckCircleFilled className="text-xs" />
                <span>{isEditingCompleted ? "Update Final Price" : "Confirm & Complete Collaboration"}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
