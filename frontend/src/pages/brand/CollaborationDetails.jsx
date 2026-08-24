import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, message, Popconfirm } from "antd";
import CompleteCollaborationModal from "@components/collaborations/CompleteCollaborationModal";
import SocialWall, { SocialEmbedCard } from "@components/SocialWall";
import {
  ThunderboltOutlined,
  CheckCircleFilled,
  CalendarOutlined,
  DollarOutlined,
  UsergroupAddOutlined,
  FileTextOutlined,
  ArrowLeftOutlined,
  LinkOutlined,
  ClockCircleOutlined,
  HourglassOutlined,
  StarOutlined,
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  MessageOutlined,
  SafetyCertificateOutlined,
  ReloadOutlined,
  FireOutlined,
  SearchOutlined,
  RiseOutlined,
  FallOutlined,
} from "@ant-design/icons";

// Official platform vector SVGs
const PLATFORM_ICONS = {
  Instagram: (
    <svg className="w-3.5 h-3.5 text-pink-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  YouTube: (
    <svg className="w-3.5 h-3.5 text-red-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  LinkedIn: (
    <svg className="w-3.5 h-3.5 text-blue-700 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  Facebook: (
    <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
};

const getPlatformIcon = (platform = "") => {
  const p = platform.trim();
  for (const [key, icon] of Object.entries(PLATFORM_ICONS)) {
    if (key.toLowerCase() === p.toLowerCase()) return icon;
  }
  return <span className="text-xs">🌐</span>;
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "Open Schedule";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Open Schedule";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const BrandCollaborationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [collaboration, setCollaboration] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters for tasks
  const [taskStatusFilter, setTaskStatusFilter] = useState("all");
  const [taskSearchTerm, setTaskSearchTerm] = useState("");

  // Review Modal state (Approve, Request Revision, Reject)
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [taskToReview, setTaskToReview] = useState(null);
  const [reviewAction, setReviewAction] = useState("approved"); // "approved", "revision_requested", "rejected"
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Collaboration completion & final price modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [isEditingPrice, setIsEditingPrice] = useState(false);
  const [updatingCollabStatus, setUpdatingCollabStatus] = useState(false);

  // Fetch collaboration details & tasks
  const fetchCollaborationData = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Get collaboration by ID
      const collabRes = await axios.get(API_PATHS.COLLABORATION.BY_ID(id), {
        withCredentials: true,
      });

      if (collabRes.data?.success) {
        setCollaboration(collabRes.data.data);
      } else {
        setError(collabRes.data?.message || "Collaboration not found");
      }

      // 2. Get tasks
      const tasksRes = await axios.get(
        API_PATHS.TASKS.BY_COLLABORATION(id),
        { withCredentials: true }
      );

      if (tasksRes.data?.success) {
        setTasks(tasksRes.data.data || []);
      }
    } catch (err) {
      console.error("Error fetching collaboration details:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load collaboration. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCollaborationData();
    }
  }, [id]);

  // Check if collaboration period has expired
  const isExpired = useMemo(() => {
    if (!collaboration?.endDate) return false;
    const end = new Date(collaboration.endDate);
    const now = new Date();
    return (
      end < now &&
      collaboration.status !== "completed" &&
      collaboration.status !== "cancelled" &&
      collaboration.status !== "rejected"
    );
  }, [collaboration]);

  // Open Review Modal
  const handleOpenReviewModal = (task, defaultAction = "approved") => {
    setTaskToReview(task);
    setReviewAction(defaultAction);
    setReviewFeedback(task.taskDetails?.feedback || "");
    setReviewModalOpen(true);
  };

  // Submit Task Review (Approve, Revision, Reject)
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!taskToReview) return;

    setSubmittingReview(true);
    try {
      const taskId = taskToReview._id || taskToReview.id;
      const res = await axios.patch(
        API_PATHS.TASKS.REVIEW(taskId),
        {
          status: reviewAction,
          feedback: reviewFeedback.trim(),
        },
        { withCredentials: true }
      );

      if (res.data?.success) {
        setTasks((prev) =>
          prev.map((t) => ((t._id || t.id) === taskId ? res.data.data : t))
        );
        setReviewModalOpen(false);
        setTaskToReview(null);

        if (reviewAction === "approved") {
          message.success("Deliverable approved successfully!");
        } else if (reviewAction === "revision_requested") {
          message.info("Revision request sent to creator.");
        } else {
          message.warning("Deliverable marked as rejected.");
        }
      }
    } catch (err) {
      console.error("Error reviewing task:", err);
      message.error(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Mark Collaboration as Completed
  const handleUpdateCollaborationStatus = async (newStatus) => {
    setUpdatingCollabStatus(true);
    try {
      const res = await axios.patch(
        API_PATHS.COLLABORATION.UPDATE_STATUS(id),
        { status: newStatus },
        { withCredentials: true }
      );

      if (res.data?.success) {
        setCollaboration((prev) => ({ ...prev, status: newStatus }));
        message.success(`Collaboration status updated to ${newStatus}!`);
      }
    } catch (err) {
      console.error("Error updating collaboration status:", err);
      message.error(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdatingCollabStatus(false);
    }
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const details = t.taskDetails || {};
      const status = (t.status || details.status || "pending").toLowerCase();

      if (taskStatusFilter !== "all" && status !== taskStatusFilter) {
        return false;
      }

      if (taskSearchTerm.trim()) {
        const q = taskSearchTerm.toLowerCase().trim();
        const title = (details.title || t.title || "").toLowerCase();
        const desc = (details.description || t.description || "").toLowerCase();
        const deliverable = (details.deliverableType || t.deliverableType || "").toLowerCase();
        return title.includes(q) || desc.includes(q) || deliverable.includes(q);
      }

      return true;
    });
  }, [tasks, taskStatusFilter, taskSearchTerm]);

  // Compute Task Completion Stats
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => {
      const s = (t.status || t.taskDetails?.status || "").toLowerCase();
      return s === "approved" || s === "completed";
    }).length;
    const submitted = tasks.filter((t) => {
      const s = (t.status || t.taskDetails?.status || "").toLowerCase();
      return s === "submitted";
    }).length;
    const pending = tasks.filter((t) => {
      const s = (t.status || t.taskDetails?.status || "").toLowerCase();
      return !s || s === "pending" || s === "in_progress" || s === "revision_requested";
    }).length;

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, submitted, pending, percentage };
  }, [tasks]);

  // Extract all submitted deliverables from tasks for the Social Wall
  const submittedDeliverables = useMemo(() => {
    const items = [];
    tasks.forEach((t) => {
      const details = t.taskDetails || {};
      const submissions =
        Array.isArray(details.submissions) && details.submissions.length > 0
          ? details.submissions
          : Array.isArray(t.submissions) && t.submissions.length > 0
          ? t.submissions
          : [];

      if (submissions.length > 0) {
        submissions.forEach((sub) => {
          if (sub && sub.url && typeof sub.url === "string" && sub.url.trim()) {
            items.push({
              title: details.title || t.title || "Campaign Deliverable",
              url: sub.url.trim(),
              link: sub.url.trim(),
              platform: sub.platform || details.platform || t.platform || "Social Media",
              description: details.description || t.description || "",
              status: t.status || details.status,
              submittedAt: t.submittedAt || details.submittedAt || t.updatedAt,
            });
          }
        });
      } else {
        const singleUrl =
          t.submissionUrl || details.submissionUrl || t.url || details.url;
        if (singleUrl && typeof singleUrl === "string" && singleUrl.trim()) {
          items.push({
            title: details.title || t.title || "Campaign Deliverable",
            url: singleUrl.trim(),
            link: singleUrl.trim(),
            platform: details.platform || t.platform || "Social Media",
            description: details.description || t.description || "",
            status: t.status || details.status,
            submittedAt: t.submittedAt || details.submittedAt || t.updatedAt,
          });
        }
      }
    });
    return items;
  }, [tasks]);

  // Status Badge Component
  const renderTaskStatusBadge = (status = "pending") => {
    const s = status.toLowerCase();
    switch (s) {
      case "approved":
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <CheckCircleFilled className="text-emerald-500 text-xs" />
            <span>Approved Deliverable</span>
          </span>
        );
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <HourglassOutlined className="text-purple-500 text-xs animate-pulse" />
            <span>Submitted for Review</span>
          </span>
        );
      case "revision_requested":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <EditOutlined className="text-orange-500 text-xs" />
            <span>Revision Requested</span>
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <CloseOutlined className="text-rose-500 text-xs" />
            <span>Rejected</span>
          </span>
        );
      case "pending":
      case "in_progress":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <ClockCircleOutlined className="text-amber-500 text-xs" />
            <span>In Progress</span>
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-7xl mx-auto space-y-6">
        <div className="h-14 bg-white rounded-2xl animate-pulse" />
        <div className="h-64 bg-white rounded-3xl animate-pulse" />
        <div className="h-96 bg-white rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (error || !collaboration) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-20">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl shadow-xs">
          ⚠️
        </div>
        <h2 className="text-xl font-extrabold text-slate-950">
          Collaboration Record Not Found
        </h2>
        <p className="text-xs text-slate-500">{error || "Unable to fetch collaboration details."}</p>
        <Link
          to="/brand/collaborations"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs"
        >
          ← Back to Collaborations
        </Link>
      </div>
    );
  }

  const campaign = collaboration.campaignId || {};
  const influencer = collaboration.influencerId || {};
  const influencerName = influencer.name || "Influencer Creator";
  const agreedAmount = Number(collaboration.agreedAmount || 0);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 font-sans text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Top Header Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            to="/brand/collaborations"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-all self-start"
          >
            <ArrowLeftOutlined className="text-xs" />
            <span>Back to All Collaborations</span>
          </Link>

          <div className="flex items-center gap-2.5 self-end sm:self-auto flex-wrap">
            <span className="text-xs font-bold text-slate-400">Deal Status:</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize shadow-2xs ${
                isExpired
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : collaboration.status === "completed"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {isExpired ? "Concluded / Overdue" : collaboration.status || "Active Contract"}
            </span>

            {collaboration.status !== "completed" ? (
              <button
                type="button"
                onClick={() => {
                  setIsEditingPrice(false);
                  setCompleteModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md shadow-emerald-600/25 cursor-pointer flex items-center gap-1.5"
              >
                <CheckOutlined className="text-xs" />
                <span>Complete & Specify Final Price</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsEditingPrice(true);
                  setCompleteModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 transition-all shadow-2xs cursor-pointer flex items-center gap-1.5"
              >
                <EditOutlined className="text-xs text-slate-500" />
                <span>Adjust Final Price (${(collaboration.finalAmount ?? agreedAmount).toLocaleString()})</span>
              </button>
            )}
          </div>
        </div>

        {/* Expired Collaboration Notice Box */}
        {isExpired && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex items-start gap-3.5 text-amber-900 shadow-xs">
            <ClockCircleOutlined className="text-xl text-amber-600 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-900">
                Collaboration Timeline Concluded on {formatDate(collaboration.endDate)}
              </h3>
              <p className="text-xs text-amber-800 leading-relaxed font-normal">
                This creator agreement has reached its completion milestone date. All deliverable review links and performance records remain archived below.
              </p>
            </div>
          </div>
        )}

        {/* Creator Profile & Campaign Summary Card (Light Theme) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-2">
            {/* Creator Profile */}
            <div className="flex items-start gap-4 flex-1">
              {influencer.profileImage ? (
                <img
                  src={influencer.profileImage}
                  alt={influencerName}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center font-black text-2xl shadow-2xs shrink-0">
                  {influencerName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
                    {influencerName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                    Partnered Creator
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Active influencer collaboration contract
                </p>
              </div>
            </div>

            {/* Key Contract Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0 lg:w-[420px]">
              {collaboration.status === "completed" ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/90 text-center relative overflow-hidden">
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                      Final Payout
                    </span>
                    {collaboration.finalAmount !== undefined && collaboration.finalAmount !== agreedAmount && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-200/80 text-emerald-900">
                        {collaboration.finalAmount > agreedAmount ? "Bonus" : "Adjusted"}
                      </span>
                    )}
                  </div>
                  <span className="text-xl font-black text-emerald-700 mt-0.5 block">
                    ${(collaboration.finalAmount ?? agreedAmount).toLocaleString()}
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-600 block">
                    Initial: ${agreedAmount.toLocaleString()}
                  </span>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-center">
                  <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                    Agreed Pay
                  </span>
                  <span className="text-xl font-black text-emerald-700 mt-0.5 block">
                    ${agreedAmount.toLocaleString()}
                  </span>
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Deadline
                </span>
                <span className="text-xs font-bold text-slate-700 mt-1 block truncate">
                  {formatDate(collaboration.endDate)}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-center col-span-2 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  Tasks Done
                </span>
                <span className="text-xl font-black text-slate-900 mt-0.5 block">
                  {taskStats.completed}/{taskStats.total}
                </span>
              </div>
            </div>
          </div>

          {/* Associated Campaign Info */}
          <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                Associated Campaign Brief
              </span>
              <span className="text-sm font-bold text-slate-950">
                {campaign.name || "Campaign Details"}
              </span>
              {campaign.category && (
                <span className="text-rose-700 ml-2 font-bold px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200/70 text-[10px]">
                  {campaign.category}
                </span>
              )}
            </div>

            {campaign.platforms?.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {campaign.platforms.map((p, pIdx) => (
                  <span
                    key={pIdx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-slate-800 border border-slate-200 shadow-2xs"
                  >
                    {getPlatformIcon(p)}
                    <span>{p}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Deliverables Progress</span>
              <span>{taskStats.percentage}% Approved</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-rose-600 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${taskStats.percentage}%` }}
              />
            </div>
          </div>

          {/* Completion Feedback Notes if available */}
          {collaboration.status === "completed" && collaboration.completionNotes && (
            <div className="pt-3 border-t border-slate-100 flex items-start gap-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
              <SafetyCertificateOutlined className="text-base text-emerald-600 mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                  Brand Completion Feedback & Notes
                </span>
                <p className="text-xs text-slate-700 font-medium leading-relaxed italic">
                  "{collaboration.completionNotes}"
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Campaign Deliverables & Social Wall Showcase */}
        {submittedDeliverables.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <FireOutlined className="text-red-500 text-lg" />
                  <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">
                    Campaign Deliverables & Social Wall
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    {submittedDeliverables.length}{" "}
                    {submittedDeliverables.length === 1 ? "Deliverable" : "Deliverables"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-normal">
                  Live interactive gallery of videos, reels, and social deliverables submitted by {influencerName}.
                </p>
              </div>
            </div>

            {/* SocialWall Interactive Feed */}
            <SocialWall items={submittedDeliverables} showControls={true} />
          </div>
        )}

        {/* Deliverables & Submission Review Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">
              Influencer Deliverables & Task Submissions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-normal">
              Review live deliverable proof links from {influencerName}, approve deliverables, or request revisions.
            </p>
          </div>

          {/* Task Filter & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {[
                { id: "all", label: `All Deliverables (${tasks.length})` },
                { id: "submitted", label: `Submitted Proofs (${taskStats.submitted})` },
                { id: "pending", label: `In Progress (${taskStats.pending})` },
                { id: "approved", label: `Approved (${taskStats.completed})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTaskStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    taskStatusFilter === tab.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100/90 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative w-full md:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <SearchOutlined className="text-xs" />
              </span>
              <input
                type="text"
                placeholder="Search deliverable tasks..."
                value={taskSearchTerm}
                onChange={(e) => setTaskSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
              />
              {taskSearchTerm && (
                <button
                  type="button"
                  onClick={() => setTaskSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer text-xs"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* Tasks List */}
          {filteredTasks.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-3xl space-y-3 bg-slate-50/50">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl mx-auto shadow-2xs">
                <FileTextOutlined />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">No deliverable tasks found</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  {taskSearchTerm || taskStatusFilter !== "all"
                    ? "No deliverables match your selected filter criteria."
                    : "No deliverable tasks are linked to this collaboration brief."}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map((task) => {
                const taskId = task._id || task.id;
                const details = task.taskDetails || {};
                const rawStatus = (task.status || details.status || "pending").toLowerCase();
                const taskTitle = details.title || task.title || "Deliverable Task";
                const taskDescription = details.description || task.description || "";
                const taskPlatform = details.platform || task.platform || "";
                const taskDeliverableType = details.deliverableType || task.deliverableType || "";
                const taskDueDate = task.dueDate || details.dueDate;
                const taskSubmissionUrl = task.submissionUrl || details.submissionUrl;
                const taskSubmissionNotes = task.submissionNotes || details.submissionNotes;
                const taskSubmittedAt = task.submittedAt || details.submittedAt;
                const taskFeedback = task.feedback || details.feedback;

                return (
                  <div
                    key={taskId}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs hover:shadow-md transition-all relative overflow-hidden"
                  >
                    {/* Task Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {taskPlatform && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200/80">
                              {getPlatformIcon(taskPlatform)}
                              <span>{taskDeliverableType || taskPlatform}</span>
                            </span>
                          )}

                          {taskDueDate && (
                            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                              <CalendarOutlined className="text-slate-400" />
                              <span>Due: {formatDate(taskDueDate)}</span>
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-extrabold text-slate-950">
                          {taskTitle}
                        </h3>

                        {/* Description */}
                        {taskDescription && (
                          <p className="text-xs text-slate-600 leading-relaxed font-normal">
                            {taskDescription}
                          </p>
                        )}
                      </div>

                      {/* Status Badge */}
                      {renderTaskStatusBadge(rawStatus)}
                    </div>

                    {/* Submission Deliverable Review Section & Social Wall Preview */}
                    {taskSubmissionUrl ? (
                      <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200/80 text-xs space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-purple-900 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                            <span>📥</span> Creator Deliverable Submission:
                          </span>
                          {taskSubmittedAt && (
                            <span className="text-[11px] text-purple-700 font-semibold">
                              Submitted on {formatDate(taskSubmittedAt)}
                            </span>
                          )}
                        </div>

                        {/* Embedded Deliverable Card Preview */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                          <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-xs border border-purple-200/80 bg-white">
                            <SocialEmbedCard
                              item={{
                                title: taskTitle,
                                url: taskSubmissionUrl,
                                link: taskSubmissionUrl,
                                platform: taskPlatform,
                                description: taskDescription,
                              }}
                            />
                          </div>

                          <div className="space-y-3 flex flex-col justify-between h-full">
                            <div className="space-y-2">
                              <span className="text-[11px] font-bold text-purple-900 block">
                                Deliverable Submission Link:
                              </span>
                              <div className="p-3 bg-white rounded-xl border border-purple-200 text-xs font-mono text-purple-900 break-all">
                                {taskSubmissionUrl}
                              </div>
                              {taskSubmissionNotes && (
                                <div className="space-y-1">
                                  <span className="text-[11px] font-bold text-purple-900 block">
                                    Creator Submission Notes:
                                  </span>
                                  <p className="text-purple-950 bg-white/90 p-3 rounded-xl border border-purple-100 italic font-normal leading-relaxed">
                                    "{taskSubmissionNotes}"
                                  </p>
                                </div>
                              )}
                            </div>

                            <div>
                              <a
                                href={taskSubmissionUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/25 transition-all cursor-pointer"
                              >
                                <span>Open Live Post in New Tab</span>
                                <LinkOutlined className="text-xs" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-500 flex items-center gap-2">
                        <ClockCircleOutlined className="text-amber-500" />
                        <span>Awaiting deliverable submission link from {influencerName}.</span>
                      </div>
                    )}

                    {/* Existing Brand Feedback */}
                    {taskFeedback && (
                      <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs space-y-1">
                        <span className="font-bold text-amber-900 flex items-center gap-1.5">
                          <MessageOutlined className="text-amber-600" />
                          <span>Brand Review Feedback:</span>
                        </span>
                        <p className="text-amber-900 leading-relaxed font-normal">{taskFeedback}</p>
                      </div>
                    )}

                    {/* Review Actions for Brand */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2 flex-wrap">
                        {rawStatus === "approved" || rawStatus === "completed" ? (
                          <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs inline-flex items-center gap-1.5">
                            <CheckCircleFilled className="text-emerald-500" />
                            <span>Deliverable Approved</span>
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenReviewModal(task, "approved")}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md shadow-emerald-600/25 cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <CheckOutlined className="text-xs" />
                              <span>Approve Deliverable</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenReviewModal(task, "revision_requested")}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-orange-800 bg-orange-100 hover:bg-orange-200 transition-all cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <EditOutlined className="text-xs" />
                              <span>Request Revision</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenReviewModal(task, "rejected")}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-all cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <CloseOutlined className="text-xs" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal: Review Deliverable (Approve / Request Revision / Reject) */}
        {reviewModalOpen && taskToReview && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <span className="text-[10px] uppercase font-bold text-red-600 block">
                    Deliverable Review
                  </span>
                  <h3 className="text-base font-extrabold text-slate-950">
                    {taskToReview.taskDetails?.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center text-sm font-bold cursor-pointer"
                >
                  <CloseOutlined />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="p-6 space-y-4 text-xs">
                {/* Decision Action Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Review Decision *
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setReviewAction("approved")}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        reviewAction === "approved"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800 font-bold ring-2 ring-emerald-500/20 shadow-2xs"
                          : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      }`}
                    >
                      <span className="block text-base mb-1">✓</span>
                      <span className="text-xs font-bold">Approve</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReviewAction("revision_requested")}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        reviewAction === "revision_requested"
                          ? "border-orange-600 bg-orange-50 text-orange-800 font-bold ring-2 ring-orange-500/20 shadow-2xs"
                          : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      }`}
                    >
                      <span className="block text-base mb-1">✏️</span>
                      <span className="text-xs font-bold">Revision</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReviewAction("rejected")}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        reviewAction === "rejected"
                          ? "border-rose-600 bg-rose-50 text-rose-800 font-bold ring-2 ring-rose-500/20 shadow-2xs"
                          : "border-slate-200 hover:bg-slate-50 text-slate-600"
                      }`}
                    >
                      <span className="block text-base mb-1">✕</span>
                      <span className="text-xs font-bold">Reject</span>
                    </button>
                  </div>
                </div>

                {/* Feedback / Instructions for creator */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Feedback & Comments for Creator
                  </label>
                  <textarea
                    rows={4}
                    placeholder={
                      reviewAction === "revision_requested"
                        ? "Specify what changes, edits, or timestamps need revisions..."
                        : "Add praise or approval comments for the creator..."
                    }
                    value={reviewFeedback}
                    onChange={(e) => setReviewFeedback(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 leading-relaxed shadow-2xs"
                  />
                </div>

                {/* Buttons */}
                <div className="pt-3 flex items-center justify-end border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:opacity-60 shadow-md shadow-red-600/25 transition-all cursor-pointer"
                  >
                    {submittingReview ? "Submitting..." : "Save Decision"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Complete Collaboration & Final Price Modal */}
        <CompleteCollaborationModal
          isOpen={completeModalOpen}
          onClose={() => setCompleteModalOpen(false)}
          collaboration={collaboration}
          isEditingCompleted={isEditingPrice}
          onSuccess={(updatedData) => {
            setCollaboration((prev) => ({
              ...prev,
              ...updatedData,
              status: "completed",
              finalAmount: updatedData.finalAmount,
              completionNotes: updatedData.completionNotes,
              completedAt: updatedData.completedAt || new Date(),
            }));
          }}
        />
      </div>
    </div>
  );
};

export default BrandCollaborationDetails;
