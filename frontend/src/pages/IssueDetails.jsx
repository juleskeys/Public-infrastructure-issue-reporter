import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Chip,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import axios from '../utils/axiosConfig';
import { AuthContext } from '../context/AuthContext';

const IssueDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  useEffect(() => {
    fetchIssue();
    fetchComments();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const response = await axios.get(`/api/issues/${id}`);
      setIssue(response.data.issue);
      setStatus(response.data.issue.status);
      setResolutionNotes(response.data.issue.resolution_notes || '');
    } catch (error) {
      setError('Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    setCommentsLoading(true);
    setCommentError('');
    try {
      const response = await axios.get(`/api/issues/${id}/comments`);
      setComments(response.data.comments || []);
    } catch (err) {
      // Do not block issue details if comments fail
      setCommentError(
        err.response?.data?.error || 'Failed to load conversation for this issue'
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.patch(`/api/issues/${id}/status`, {
        status,
        resolutionNotes: resolutionNotes || undefined,
      });

      setIssue(response.data.issue);
      setSuccess('Status updated successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'in_progress':
        return 'info';
      case 'resolved':
        return 'success';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!issue) {
    return (
      <Container>
        <Alert severity="error">Issue not found</Alert>
      </Container>
    );
  }

  const canUpdateStatus = user?.role === 'authority' && issue.assigned_to === user.id;

  const isReporter = issue.user_id === user?.id;
  const isAssignedAuthority = user?.role === 'authority' && issue.assigned_to === user.id;
  const isAdmin = user?.role === 'admin';
  const canComment = isReporter || isAssignedAuthority || isAdmin;

  const handleAddComment = async () => {
    if (!commentText.trim()) {
      setCommentError('Please enter a message');
      return;
    }

    setCommentSubmitting(true);
    setCommentError('');

    try {
      const response = await axios.post(`/api/issues/${id}/comments`, {
        message: commentText.trim(),
      });

      if (response.data.success && response.data.comment) {
        setComments(prev => [...prev, response.data.comment]);
        setCommentText('');
      } else {
        // Fallback: reload comments
        await fetchComments();
      }
    } catch (err) {
      if (err.response?.data?.error) {
        setCommentError(err.response.data.error);
      } else if (err.message) {
        setCommentError(err.message);
      } else {
        setCommentError('Failed to send message. Please try again.');
      }
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/dashboard')}
        sx={{ mb: 2 }}
      >
        Back to Dashboard
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" component="h1">
            {issue.title}
          </Typography>
          <Chip
            label={issue.status.replace('_', ' ').toUpperCase()}
            color={getStatusColor(issue.status)}
          />
        </Box>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Description
            </Typography>
            <Typography variant="body1" paragraph>
              {issue.description}
            </Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Location
            </Typography>
            <Typography variant="body1" paragraph>
              {issue.location}
            </Typography>

            {issue.latitude && issue.longitude && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Coordinates
                </Typography>
                <Typography variant="body1">
                  {issue.latitude}, {issue.longitude}
                </Typography>
              </>
            )}

            {issue.image_url && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Image
                </Typography>
                <img
                  src={`http://localhost:5000${issue.image_url}`}
                  alt="Issue"
                  style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px' }}
                />
              </Box>
            )}

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Reporter
            </Typography>
            <Typography variant="body1">
              {issue.reporter_name} ({issue.reporter_email})
            </Typography>

            {issue.assigned_authority_name && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Assigned To
                </Typography>
                <Typography variant="body1">{issue.assigned_authority_name}</Typography>
              </>
            )}

            {issue.resolution_notes && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Resolution Notes
                </Typography>
                <Typography variant="body1">{issue.resolution_notes}</Typography>
              </>
            )}

            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              Reported on: {new Date(issue.created_at).toLocaleString()}
            </Typography>
          </CardContent>
        </Card>

        {canUpdateStatus && (
          <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
            <Typography variant="h6" gutterBottom>
              Update Status
            </Typography>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}
            <TextField
              select
              fullWidth
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              margin="normal"
              SelectProps={{
                native: true,
              }}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </TextField>
            <TextField
              fullWidth
              label="Resolution Notes (optional)"
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              margin="normal"
              multiline
              rows={3}
            />
            <Button
              variant="contained"
              onClick={handleStatusUpdate}
              disabled={updating}
              sx={{ mt: 2 }}
            >
              {updating ? <CircularProgress size={24} /> : 'Update Status'}
            </Button>
          </Paper>
        )}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Conversation
          </Typography>
          {commentError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {commentError}
            </Alert>
          )}
          {commentsLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" sx={{ py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : comments.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              No messages yet. Start the conversation about this issue.
            </Typography>
          ) : (
            <Box sx={{ mb: 2, maxHeight: 300, overflowY: 'auto' }}>
              {comments.map((comment) => (
                <Box
                  key={comment.id}
                  sx={{
                    mb: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor:
                      comment.user_id === user?.id
                        ? 'primary.light'
                        : 'grey.100',
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle2">
                      {comment.user_name}{' '}
                      <Typography
                        component="span"
                        variant="caption"
                        color="text.secondary"
                      >
                        ({comment.user_role})
                      </Typography>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(comment.created_at).toLocaleString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {comment.message}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

          {canComment && (
            <Box sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Write a message"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                multiline
                minRows={2}
              />
              <Box display="flex" justifyContent="flex-end" sx={{ mt: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleAddComment}
                  disabled={commentSubmitting}
                >
                  {commentSubmitting ? <CircularProgress size={24} /> : 'Send'}
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

export default IssueDetails;

