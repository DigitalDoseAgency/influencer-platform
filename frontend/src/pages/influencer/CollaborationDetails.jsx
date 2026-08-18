import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Modal } from "antd";
import {
  PlusOutlined,
  SendOutlined,
  LinkOutlined,
  CheckCircleFilled,
  ArrowLeftOutlined,
  FileTextOutlined,
  WarningOutlined,
  DeleteOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  GlobalOutlined,
  VideoCameraOutlined,
  CalendarOutlined,
  CommentOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  UploadOutlined,
  CheckOutlined,
  CloseOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

// Platform icons and color badges with Ant Design icons
const PLATFORM_CONFIG = {
  instagram: {
    icon: <InstagramOutlined className="text-pink-500 text-xs" />,
    label: "Instagram",
    bg: "bg-pink-50 text-pink-700 border-pink-200",
  },
  youtube: {
    icon: <YoutubeOutlined className="text-red-500 text-xs" />,
    label: "YouTube",
    bg: "bg-red-50 text-red-700 border-red-200",
  },
  tiktok: {
    icon: <VideoCameraOutlined className="text-slate-800 text-xs" />,
    label: "TikTok",
    bg: "bg-slate-100 text-slate-800 border-slate-300",
  },
  "x (twitter)": {
    icon: <TwitterOutlined className="text-sky-500 text-xs" />,
    label: "X / Twitter",
    bg: "bg-sky-50 text-sky-700 border-sky-200",
  },
  twitter: {
    icon: <TwitterOutlined className="text-sky-500 text-xs" />,
    label: "Twitter",
    bg: "bg-sky-50 text-sky-700 border-sky-200",
  },
  linkedin: {
    icon: <LinkedinOutlined className="text-blue-500 text-xs" />,
    label: "LinkedIn",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  facebook: {
    icon: <FacebookOutlined className="text-indigo-500 text-xs" />,
    label: "Facebook",
    bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
};

const getPlatformBadge = (platform = "") => {
  const key = String(platform).toLowerCase().trim();
  for (const [p, config] of Object.entries(PLATFORM_CONFIG)) {
    if (key.includes(p)) return config;
  }
  return {
    icon: <GlobalOutlined className="text-slate-500 text-xs" />,
    label: platform || "Social Platform",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
  };
};

// Task Status configuration
const TASK_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
    icon: <ClockCircleOutlined className="text-amber-600 text-xs" />,
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500 animate-pulse",
    icon: <ThunderboltOutlined className="text-blue-600 text-xs" />,
  },
  submitted: {
    label: "Submitted",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    dotClass: "bg-purple-500",
    icon: <UploadOutlined className="text-purple-600 text-xs" />,
  },
  approved: {
    label: "Approved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    icon: <CheckOutlined className="text-emerald-600 text-xs" />,
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
    dotClass: "bg-teal-500",
    icon: <CheckCircleFilled className="text-teal-600 text-xs" />,
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-500",
    icon: <CloseOutlined className="text-rose-600 text-xs" />,
  },
  revision_requested: {
    label: "Revision Requested",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    dotClass: "bg-amber-500",
    icon: <CommentOutlined className="text-amber-700 text-xs" />,
  },
};

// Date formatter helper
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const CollaborationDetails = () => {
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

  // Submit Deliverable Modal state supporting dynamic platforms & URLs
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [submittingTask, setSubmittingTask] = useState(null);
  const [submissionData, setSubmissionData] = useState({
    title: "",
    submissions: [{ platform: "Instagram", url: "" }],
  });
  const [savingSubmission, setSavingSubmission] = useState(false);

  // Fetch collaboration details and tasks
  const fetchCollaborationData = async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Fetch collaboration info
      const collabRes = await axios.get(API_PATHS.COLLABORATION.BY_ID(id), {
        withCredentials: true,
      });

      if (collabRes.data?.success) {
        setCollaboration(collabRes.data.data);
      } else {
        setError(collabRes.data?.message || "Collaboration not found");
      }

      // 2. Fetch tasks for this collaboration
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

  // Open Submit Deliverable Modal
  const handleOpenSubmitModal = (task = null) => {
    setSubmittingTask(task);
    if (task) {
      const taskObj = task.task || task.taskDetails || {};
      let subs = [];
      if (Array.isArray(taskObj.submissions) && taskObj.submissions.length > 0) {
        subs = taskObj.submissions.map((s) => ({
          platform: s.platform || "Instagram",
          url: s.url || "",
        }));
      } else {
        subs = [
          {
            platform: taskObj.platform || task.platform || "Instagram",
            url: taskObj.url || task.url || task.submissionUrl || "",
          },
        ];
      }

      setSubmissionData({
        title: taskObj.title || task.title || "Campaign Deliverable",
        submissions: subs.length > 0 ? subs : [{ platform: "Instagram", url: "" }],
      });
    } else {
      // New deliverable task submission
      const defaultPlatform =
        Array.isArray(collaboration?.campaignId?.platforms) &&
        collaboration.campaignId.platforms.length > 0
          ? collaboration.campaignId.platforms[0]
          : "Instagram";

      setSubmissionData({
        title: `${collaboration?.campaignId?.name || "Campaign"} Deliverable`,
        submissions: [{ platform: defaultPlatform, url: "" }],
      });
    }
    setSubmitModalOpen(true);
  };

  // Add another platform & URL row
  const handleAddPlatformRow = () => {
    setSubmissionData((prev) => ({
      ...prev,
      submissions: [...prev.submissions, { platform: "Instagram", url: "" }],
    }));
  };

  // Remove a platform & URL row
  const handleRemovePlatformRow = (index) => {
    if (submissionData.submissions.length <= 1) return;
    setSubmissionData((prev) => ({
      ...prev,
      submissions: prev.submissions.filter((_, i) => i !== index),
    }));
  };

  // Update a platform & URL row
  const handlePlatformChange = (index, field, value) => {
    setSubmissionData((prev) => {
      const updated = [...prev.submissions];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, submissions: updated };
    });
  };

  // Submit Deliverable based on exact influencerTaskSchema
  const handleSaveSubmission = async (e) => {
    e.preventDefault();

    const validSubmissions = submissionData.submissions.filter(
      (s) => s.url && s.url.trim()
    );

    if (validSubmissions.length === 0) {
      message.error("Please provide at least one valid deliverable URL / proof link");
      return;
    }

    setSavingSubmission(true);
    try {
      if (submittingTask) {
        // Submitting / updating existing task
        const taskId = submittingTask._id || submittingTask.id;
        const res = await axios.patch(
          API_PATHS.TASKS.SUBMIT(taskId),
          {
            title: submissionData.title.trim(),
            submissions: validSubmissions,
            url: validSubmissions[0].url,
            platform: validSubmissions[0].platform,
          },
          { withCredentials: true }
        );

        if (res.data?.success) {
          message.success("Deliverables submitted successfully for brand review!");
          setTasks((prev) =>
            prev.map((t) => ((t._id || t.id) === taskId ? res.data.data : t))
          );
          setSubmitModalOpen(false);
          fetchCollaborationData();
        } else {
          message.error(res.data?.message || "Failed to submit deliverables.");
        }
      } else {
        // Creating and submitting a new deliverable task
        const targetInfluencerId =
          user?._id ||
          collaboration?.influencerId?._id ||
          collaboration?.influencerId;

        const res = await axios.post(
          API_PATHS.TASKS.CREATE,
          {
            campaignId:
              collaboration?.campaignId?._id || collaboration?.campaignId,
            collaborationId: id,
            influencerId: targetInfluencerId,
            task: {
              title: submissionData.title.trim() || "Campaign Deliverable",
              submissions: validSubmissions,
              url: validSubmissions[0].url,
              platform: validSubmissions[0].platform,
            },
            status: "submitted",
            submitDate: new Date(),
          },
          { withCredentials: true }
        );

        if (res.data?.success) {
          message.success("Deliverables created and submitted successfully!");
          if (res.data.data) {
            setTasks((prev) => [res.data.data, ...prev]);
          }
          setSubmitModalOpen(false);
          fetchCollaborationData();
        } else {
          message.error(res.data?.message || "Failed to create deliverable.");
        }
      }
    } catch (err) {
      console.error("Error submitting deliverables:", err);
      message.error(err.response?.data?.message || "Failed to submit deliverables.");
    } finally {
      setSavingSubmission(false);
    }
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const taskObj = t.task || t.taskDetails || {};
      const status = (t.status || "pending").toLowerCase();

      if (taskStatusFilter !== "all" && status !== taskStatusFilter) {
        return false;
      }

      if (taskSearchTerm.trim()) {
        const q = taskSearchTerm.toLowerCase().trim();
        const title = (taskObj.title || t.title || "").toLowerCase();
        const platform = (taskObj.platform || t.platform || "").toLowerCase();
        return title.includes(q) || platform.includes(q);
      }

      return true;
    });
  }, [tasks, taskStatusFilter, taskSearchTerm]);

  // Compute Task Completion Stats
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(
      (t) => t.status === "approved" || t.status === "completed"
    ).length;
    const submitted = tasks.filter((t) => t.status === "submitted").length;
    const pending = tasks.filter(
      (t) => !t.status || t.status === "pending" || t.status === "in_progress"
    ).length;

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, submitted, pending, percentage };
  }, [tasks]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60 p-6 w-full space-y-6">
        <div className="h-12 bg-white rounded-2xl animate-pulse" />
        <div className="h-64 bg-white rounded-3xl animate-pulse" />
        <div className="h-96 bg-white rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (error || !collaboration) {
    return (
      <div className="min-h-screen bg-slate-50/60 p-6 w-full flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-2xl">
          <WarningOutlined />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Collaboration Not Found
        </h2>
        <p className="text-sm text-slate-500">{error || "Unable to fetch collaboration details."}</p>
        <Link
          to="/influencer/collaborations"
          className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800"
        >
          ← Back to Collaborations
        </Link>
      </div>
    );
  }

  const campaign = collaboration.campaignId || {};
  const brand = collaboration.brandId || campaign.brandId || {};
  const brandName = brand.name || "Brand Partner";

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8 space-y-6 w-full">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/influencer/collaborations"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-red-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-all cursor-pointer"
        >
          <ArrowLeftOutlined className="text-xs" />
          <span>Back to Collaborations</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="text-xs text-slate-400 font-medium">Contract State:</span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold capitalize border shadow-2xs ${
              collaboration.status === "completed"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : collaboration.status === "submitted"
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }`}
          >
            {collaboration.status || "Active"}
          </span>
        </div>
      </div>

      {/* Collaboration Overview Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Campaign & Brand Details */}
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wider">
                Active Brand Partnership
              </span>
              {campaign.category && (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {campaign.category}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {campaign.name || campaign.title || "Campaign Collaboration"}
            </h1>

            {/* Brand details */}
            <div className="flex items-center gap-3 pt-1">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center font-black text-sm shadow-xs overflow-hidden">
                {brand.profileImage ? (
                  <img
                    src={brand.profileImage}
                    alt={brandName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  brandName.substring(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block font-medium uppercase tracking-wider">Brand Partner</span>
                <span className="text-sm font-bold text-slate-900">{brandName}</span>
                {brand.email && (
                  <span className="text-xs text-slate-400 ml-1.5">({brand.email})</span>
                )}
              </div>
            </div>
          </div>

          {/* Key Metrics / Contract Figures */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0 lg:w-96">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                {collaboration.status === "completed" && collaboration.finalAmount !== undefined ? "Final Payout" : "Contract Payout"}
              </span>
              <span className="text-xl font-black text-emerald-700 mt-1 block">
                ${(collaboration.finalAmount !== undefined && collaboration.finalAmount !== null ? Number(collaboration.finalAmount) : Number(collaboration.agreedAmount || collaboration.applicationId?.proposedPrice || 0)).toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {collaboration.paymentStatus === "released" ? "Paid & Cleared" : "Pending Release"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Contract Timeline
              </span>
              <span className="text-xs font-bold text-slate-800 mt-1 block">
                {formatDate(collaboration.startDate)}
              </span>
              <span className="text-[10px] text-slate-400 block">
                to {formatDate(collaboration.endDate)}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Deliverables
              </span>
              <span className="text-xl font-black text-slate-950 mt-1 block">
                {taskStats.completed}/{taskStats.total}
              </span>
              <span className="text-[10px] text-slate-400 block">
                {taskStats.percentage}% Verified
              </span>
            </div>
          </div>
        </div>

        {/* Brand Completion Feedback & Notes if completed */}
        {collaboration.status === "completed" && collaboration.completionNotes && (
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 space-y-1">
            <span className="font-extrabold text-emerald-900 uppercase tracking-wider block text-[10px]">
              Brand Partner Completion Feedback
            </span>
            <p className="italic font-medium leading-relaxed">"{collaboration.completionNotes}"</p>
          </div>
        )}

        {/* Campaign Requirements / Platforms */}
        {campaign.requirements && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
            <span className="font-bold text-slate-800 uppercase tracking-wider block text-[10px]">
              Campaign Requirements & Deliverable Guidelines
            </span>
            <p className="whitespace-pre-wrap leading-relaxed">{campaign.requirements}</p>
          </div>
        )}

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Deliverables Completion Progress</span>
            <span>{taskStats.percentage}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 to-rose-600 rounded-full transition-all duration-500"
              style={{ width: `${taskStats.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Task Management Section Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-950 tracking-tight">
              Deliverable Submissions & Proofs
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Submit your live social media post links, proof assets, and deliverable materials across platforms.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenSubmitModal(null)}
            className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <PlusOutlined className="text-xs" />
            <span>Submit Deliverable</span>
          </button>
        </div>

        {/* Task Filter & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Status Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Tasks" },
              { id: "pending", label: "Pending" },
              { id: "submitted", label: "Submitted" },
              { id: "approved", label: "Approved" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTaskStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  taskStatusFilter === tab.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search deliverables..."
              value={taskSearchTerm}
              onChange={(e) => setTaskSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
            />
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 text-xs">
              <SearchOutlined className="text-xs" />
            </span>
          </div>
        </div>

        {/* Tasks List */}
        {filteredTasks.length === 0 ? (
          <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-2xl mx-auto shadow-2xs">
              <FileTextOutlined />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-slate-900">No deliverable tasks uploaded yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Ready to deliver your content? Click the button below to submit your live post URLs across multiple platforms.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenSubmitModal(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
            >
              <PlusOutlined />
              <span>Submit Deliverable Proof</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => {
              const taskId = task._id || task.id;
              const taskObj = task.task || task.taskDetails || {};
              const rawStatus = (task.status || "pending").toLowerCase();
              const statusInfo =
                TASK_STATUS_CONFIG[rawStatus] || TASK_STATUS_CONFIG.pending;

              // Resolve list of submissions (multi-platform links)
              const submissionsList =
                Array.isArray(taskObj.submissions) && taskObj.submissions.length > 0
                  ? taskObj.submissions
                  : taskObj.url || task.url
                  ? [{ platform: taskObj.platform || task.platform || "Instagram", url: taskObj.url || task.url }]
                  : [];

              const subDate = task.submitDate || task.submittedAt;

              return (
                <div
                  key={taskId}
                  className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/90 p-5 space-y-4 transition-all"
                >
                  {/* Task Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {submissionsList.map((sub, sIdx) => {
                          const badge = getPlatformBadge(sub.platform);
                          return (
                            <span
                              key={sIdx}
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${badge.bg}`}
                            >
                              <span>{badge.icon}</span>
                              <span>{sub.platform || badge.label}</span>
                            </span>
                          );
                        })}

                        {subDate && (
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                            <CalendarOutlined className="text-slate-400 text-xs" />
                            <span>Submitted: {formatDate(subDate)}</span>
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-extrabold text-slate-900">
                        {taskObj.title || task.title || "Campaign Deliverable"}
                      </h3>
                    </div>

                    {/* Status Badge */}
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${statusInfo.badgeClass}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${statusInfo.dotClass}`} />
                      <span>{statusInfo.label}</span>
                    </div>
                  </div>

                  {/* Submission Info Preview with Multiple Platform Links */}
                  {submissionsList.length > 0 && (
                    <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs space-y-2.5 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <CheckCircleFilled className="text-emerald-500" />
                          <span>Submitted Deliverable Links ({submissionsList.length}):</span>
                        </span>
                        {subDate && (
                          <span className="text-[11px] text-slate-400">
                            Submitted on {formatDate(subDate)}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {submissionsList.map((sub, sIdx) => {
                          const badge = getPlatformBadge(sub.platform);
                          return (
                            <div
                              key={sIdx}
                              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100"
                            >
                              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800 shrink-0">
                                <span>{badge.icon}</span>
                                <span>{sub.platform || "Platform"}:</span>
                              </span>
                              <a
                                href={sub.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-bold text-red-600 hover:text-red-700 underline truncate flex items-center gap-1"
                              >
                                <LinkOutlined />
                                <span className="truncate">{sub.url}</span>
                                <span>↗</span>
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Brand Feedback if Any */}
                  {task.feedback && (
                    <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-xs space-y-1">
                      <span className="font-bold text-amber-900 flex items-center gap-1.5">
                        <CommentOutlined className="text-amber-700" />
                        <span>Brand Review & Feedback:</span>
                      </span>
                      <p className="text-amber-800">{task.feedback}</p>
                    </div>
                  )}

                  {/* Task Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => handleOpenSubmitModal(task)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs ${
                        submissionsList.length > 0
                          ? "bg-slate-100 hover:bg-slate-200 text-slate-800"
                          : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-600/20"
                      }`}
                    >
                      <SendOutlined className="text-xs" />
                      <span>{submissionsList.length > 0 ? "Update Deliverable Links" : "Submit Deliverable Links"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Modal: Dynamic Multi-Platform Deliverable Submission */}
      {submitModalOpen && (
        <Modal
          open={submitModalOpen}
          onCancel={() => setSubmitModalOpen(false)}
          footer={null}
          centered
          width={580}
          className="submit-deliverable-modal"
        >
          <div className="p-1 sm:p-2 space-y-5 font-sans">
            {/* Modal Header */}
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] uppercase font-extrabold text-red-600 tracking-wider block">
                Deliverable Submission
              </span>
              <h3 className="text-lg font-black text-slate-950 tracking-tight mt-0.5">
                {submittingTask ? "Update Deliverable Submissions" : "Submit Campaign Deliverables"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Add one or more social platforms with their corresponding live URLs / proof links.
              </p>
            </div>

            <form onSubmit={handleSaveSubmission} className="space-y-4 text-xs">
              {/* Deliverable Title */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Deliverable Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Sponsored Campaign Deliverable / Launch Content"
                  value={submissionData.title}
                  onChange={(e) =>
                    setSubmissionData({ ...submissionData, title: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                />
              </div>

              {/* Dynamic Platform & URL List */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Platform Submissions & Live URLs *
                  </label>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {submissionData.submissions.length} platform{submissionData.submissions.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="space-y-3">
                  {submissionData.submissions.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 relative"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-700">
                          Platform #{idx + 1}
                        </span>

                        {submissionData.submissions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePlatformRow(idx)}
                            className="text-xs text-rose-500 hover:text-rose-700 transition-colors p-1 cursor-pointer flex items-center gap-1"
                            title="Remove platform"
                          >
                            <DeleteOutlined />
                            <span className="text-[11px]">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {/* Platform Select */}
                        <div>
                          <select
                            value={item.platform}
                            onChange={(e) =>
                              handlePlatformChange(idx, "platform", e.target.value)
                            }
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
                          >
                            <option value="Instagram">Instagram</option>
                            <option value="YouTube">YouTube</option>
                            <option value="TikTok">TikTok</option>
                            <option value="Facebook">Facebook</option>
                            <option value="X (Twitter)">X (Twitter)</option>
                            <option value="LinkedIn">LinkedIn</option>
                            <option value="Website / Blog">Website / Blog</option>
                            <option value="Other">Other Platform</option>
                          </select>
                        </div>

                        {/* URL Input */}
                        <div className="sm:col-span-2 relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <LinkOutlined />
                          </span>
                          <input
                            type="url"
                            required
                            placeholder="https://www.instagram.com/p/... or live post URL"
                            value={item.url}
                            onChange={(e) =>
                              handlePlatformChange(idx, "url", e.target.value)
                            }
                            className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* "+ Add Another Platform & URL" Button */}
                <button
                  type="button"
                  onClick={handleAddPlatformRow}
                  className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-red-400 hover:bg-rose-50/50 rounded-xl text-xs font-bold text-slate-700 hover:text-red-600 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <PlusOutlined className="text-xs" />
                  <span>Add Another Platform & Live URL</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end border-t border-slate-100">
                <button
                  type="submit"
                  disabled={savingSubmission}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:opacity-60 shadow-md shadow-red-600/20 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <SendOutlined className="text-xs" />
                  <span>{savingSubmission ? "Submitting..." : "Send for Brand Review"}</span>
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CollaborationDetails;
