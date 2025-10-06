import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Alert,
  CircularProgress,
  Stack,
  Avatar,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider
} from '@mui/material';
import {
  Forum as ForumIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  Image as ImageIcon
} from '@mui/icons-material';
import AdminLayout from '../../layout/AdminLayout';
import axios from 'axios';
import moment from 'moment';
import 'moment/locale/th';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

function ManagePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [error, setError] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailPost, setDetailPost] = useState(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [comments, setComments] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentError, setCommentError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      Swal.fire('Error', 'คุณไม่มีสิทธิ์เข้าถึงส่วนนี้', 'error');
      navigate('/login');
      return;
    }
    axios.defaults.headers.common['Authorization'] = `Bearer ${localStorage.getItem('token')}`;
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/admin/forum/posts');
      setPosts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลโพสต์ได้');
    } finally {
      setLoading(false);
    }
  };

  // flatten comments (root + reply)
  const flattenComments = (comments) => {
    const result = [];
    const traverse = (comment, parent = null) => {
      result.push({ ...comment, parentId: parent?.id || null });
      if (comment.replies && comment.replies.length > 0) {
        comment.replies.forEach(reply => traverse(reply, comment));
      }
    };
    comments.forEach(c => traverse(c));
    return result;
  };

  const fetchComments = async (postId) => {
    setCommentsLoading(true);
    setCommentError('');
    setSelectedPostId(postId);
    try {
      const response = await axios.get(`http://localhost:5000/api/posts/${postId}/comments`);
      const nested = Array.isArray(response.data) ? response.data : [];
      setComments(flattenComments(nested));
      setShowCommentsModal(true);
    } catch (err) {
      setCommentError('ไม่สามารถโหลดคอมเมนต์ได้');
      setComments([]);
      setShowCommentsModal(true);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleStatusChange = async (postId, status) => {
    try {
      const result = await Swal.fire({
        title: 'ยืนยันการดำเนินการ',
        text: `คุณต้องการ${status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'}โพสต์นี้ใช่หรือไม่?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'ยืนยัน',
        cancelButtonText: 'ยกเลิก'
      });
      if (result.isConfirmed) {
        await axios.put(`http://localhost:5000/api/admin/forum/posts/${postId}/${status}`);
        Swal.fire('สำเร็จ', `${status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'}โพสต์เรียบร้อย`, 'success');
        fetchPosts();
      }
    } catch (err) {
      Swal.fire('ผิดพลาด', `ไม่สามารถ${status === 'approved' ? 'อนุมัติ' : 'ปฏิเสธ'}โพสต์ได้`, 'error');
    }
  };

  const handleDelete = async (postId) => {
    try {
      const result = await Swal.fire({
        title: 'ยืนยันการลบ',
        text: 'คุณต้องการลบโพสต์นี้ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'ลบ',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#d33'
      });

      if (result.isConfirmed) {
        await axios.delete(`http://localhost:5000/api/admin/posts/${postId}`);
        Swal.fire('สำเร็จ', 'ลบโพสต์เรียบร้อย', 'success');
        fetchPosts();
      }
    } catch (err) {
      Swal.fire('ผิดพลาด', 'ไม่สามารถลบโพสต์ได้', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const result = await Swal.fire({
        title: 'ยืนยันการลบ',
        text: 'คุณต้องการลบคอมเมนต์นี้ใช่หรือไม่?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'ลบ',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#d33'
      });
      if (result.isConfirmed) {
        await axios.delete(`http://localhost:5000/api/admin/forum/comments/${commentId}`);
        Swal.fire('สำเร็จ', 'ลบคอมเมนต์เรียบร้อย', 'success');
        fetchComments(selectedPostId);
        fetchPosts(); // อัปเดทจำนวนคอมเมนต์ในตารางโพสต์
      }
    } catch (err) {
      Swal.fire('ผิดพลาด', 'ไม่สามารถลบคอมเมนต์ได้', 'error');
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'rejected': return 'danger';
      case 'pending': return 'warning';
      default: return 'secondary';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return 'อนุมัติแล้ว';
      case 'rejected': return 'ปฏิเสธแล้ว';
      case 'pending': return 'รอตรวจสอบ';
      default: return 'ไม่ระบุ';
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author_name?.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterStatus === 'all') return matchesSearch;
    return matchesSearch && post.status === filterStatus;
  });

  if (loading) {
    return (
      <AdminLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <Stack alignItems="center" spacing={2}>
            <CircularProgress size={50} />
            <Typography variant="h6" color="text.secondary">
              กำลังโหลดข้อมูล...
            </Typography>
          </Stack>
        </Box>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <Alert severity="error" sx={{ maxWidth: 600 }}>
            {error}
            <Button 
              variant="outlined" 
              color="error"
              size="small" 
              sx={{ ml: 2 }}
              onClick={() => {
                setError('');
                setLoading(true);
                fetchPosts();
              }}
            >
              ลองใหม่
            </Button>
          </Alert>
        </Box>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Box sx={{ minHeight: '100vh', bgcolor: '#f0ede8' }}>
        {/* Header */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #2F5233 0%, #3D6B43 50%, #1E351F 100%)',
            color: 'white',
            py: 4,
            mb: 4,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: '50%',
              background: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="20" cy="20" r="1.5" fill="%23f9c74f" opacity="0.3"/><circle cx="80" cy="30" r="1" fill="%23f9c74f" opacity="0.2"/><circle cx="40" cy="70" r="1.2" fill="%23f9c74f" opacity="0.4"/><circle cx="90" cy="80" r="0.8" fill="%23f9c74f" opacity="0.3"/></svg>') repeat`,
              backgroundSize: '100px 100px',
              opacity: 0.1
            }
          }}
        >
          <Container maxWidth="xl" sx={{ pl: 4, position: 'relative', zIndex: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h2" fontWeight={700} mb={1} sx={{
                  textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  fontFamily: "Kanit, 'Noto Sans Thai', 'Prompt', 'Sarabun', sans-serif",
                  letterSpacing: '0.2px'
                }}>
                  <ForumIcon sx={{ 
                    mr: 1, 
                    verticalAlign: 'middle',
                    fontSize: '3rem',
                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                  }} />
                  จัดการกระดานสนทนา
                </Typography>
                <Typography variant="h4" sx={{ 
                  opacity: 0.9,
                  textShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  fontWeight: 400
                }}>
                  จัดการโพสต์และความคิดเห็น มหาวิทยาลัยราชภัฏมหาสารคาม
                </Typography>
              </Box>
              <Box sx={{ 
                textAlign: 'right',
                p: 2
              }}>
                <Typography variant="h3" fontWeight={700} sx={{
                  color: '#ffffff',
                  textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}>
                  {filteredPosts.length}
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                  โพสต์ทั้งหมด
                </Typography>
              </Box>
            </Stack>
          </Container>
        </Box>

        <Container maxWidth="xl" sx={{ pb: 4, pl: 4 }}>
          {error && (
            <Alert severity="error" onClose={() => setError('')} sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Search */}
          <Box sx={{ mb: 3, maxWidth: 600 }}>
            <TextField
              fullWidth
              placeholder="ค้นหาตามชื่อหัวข้อหรือชื่อผู้โพสต์"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ color: '#2f4b3f', mr: 1 }} />
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  bgcolor: 'white',
                  border: '2px solid rgba(47, 75, 63, 0.1)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: '#2F5233',
                    boxShadow: '0 4px 12px rgba(47, 82, 51, 0.15)'
                  },
                  '&.Mui-focused': {
                    borderColor: '#2f4b3f',
                    boxShadow: '0 4px 12px rgba(47, 75, 63, 0.15)'
                  }
                },
                '& .MuiInputBase-input': {
                  color: '#2f4b3f',
                  '&::placeholder': {
                    color: 'rgba(47, 75, 63, 0.6)'
                  }
                }
              }}
            />
          </Box>
          {/* Posts Table */}
          <Card 
            elevation={0}
            sx={{
              borderRadius: 4,
              border: '2px solid rgba(47, 75, 63, 0.1)',
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(20px)',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 12px 25px rgba(47, 75, 63, 0.1)',
                transform: 'translateY(-2px)',
                borderColor: 'rgba(249, 199, 79, 0.3)'
              }
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <TableContainer component={Paper} elevation={0} sx={{ 
                borderRadius: 4,
                background: 'transparent'
              }}>
                <Table>
                  <TableHead 
                    sx={{ 
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(247,245,243,0.95))',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      position: 'relative',
                      border: '2px solid rgba(200, 200, 200, 0.3)',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '2px',
                        background: 'linear-gradient(90deg, transparent, rgba(200, 200, 200, 0.6), transparent)'
                      }
                    }}
                  >
                    <TableRow>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>#</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>หัวข้อ</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>ผู้โพสต์</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>วันที่โพสต์</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'none',
                        letterSpacing: '0.2px',
                        whiteSpace: 'nowrap'
                      }}>คอมเมนต์</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>รูปภาพ</TableCell>
                      <TableCell sx={{ 
                        fontWeight: 700, 
                        color: '#2f4b3f', 
                        textAlign: 'center',
                        fontSize: '1.1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>การจัดการ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredPosts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ 
                          py: 6, 
                          color: '#2f4b3f',
                          fontSize: '1.1rem',
                          fontWeight: 500
                        }}>
                          <Stack alignItems="center" spacing={2}>
                            <ForumIcon sx={{ fontSize: 48, color: 'rgba(47, 75, 63, 0.3)' }} />
                            <Typography variant="h6" color="#2f4b3f">
                              ไม่พบข้อมูลโพสต์
                            </Typography>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredPosts.map((post, idx) => (
                        <TableRow 
                          key={post.id}
                          sx={{ 
                            '&:nth-of-type(odd)': { 
                              bgcolor: 'rgba(249, 199, 79, 0.03)' 
                            },
                            '&:hover': { 
                              bgcolor: 'rgba(47, 75, 63, 0.05)',
                              transform: 'scale(1.002)',
                              transition: 'all 0.2s ease'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <TableCell sx={{ 
                            fontWeight: 700, 
                            color: '#2f4b3f',
                            fontSize: '1.1rem'
                          }}>
                            {idx + 1}
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <ForumIcon sx={{ color: '#2F5233', fontSize: '1.2rem' }} />
                              <Typography fontWeight={600} sx={{ color: '#2f4b3f', fontSize: '1.1rem' }}>
                                {post.title}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Avatar sx={{ 
                                width: 40, 
                                height: 40, 
                                bgcolor: '#2F5233',
                                boxShadow: '0 4px 10px rgba(47, 82, 51, 0.25)'
                              }}>
                                <PersonIcon sx={{ fontSize: 20, color: '#ffffff' }} />
                              </Avatar>
                              <Typography variant="body2" sx={{ 
                                color: '#2f4b3f',
                                fontWeight: 500,
                                fontSize: '1.1rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '200px'
                              }}>
                                {post.author_name}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <ScheduleIcon sx={{ color: '#2F5233' }} />
                              <Typography variant="body2" sx={{ color: '#2f4b3f', fontSize: '1.1rem' }}>
                                {moment(post.created_at).locale('th').format('LLL')}
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={post.comment_count}
                              sx={{
                                minWidth: 36,
                                height: 36,
                                borderRadius: '50%',
                                bgcolor: 'rgba(47, 82, 51, 0.06)',
                                color: '#2F5233',
                                fontWeight: 700,
                                border: '2px solid rgba(47, 82, 51, 0.35)',
                                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.04)',
                                '& .MuiChip-label': {
                                  px: 0,
                                  fontSize: '1.1rem'
                                },
                                '&:hover': {
                                  transform: 'scale(1.05)',
                                  bgcolor: 'rgba(47, 82, 51, 0.1)'
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {post.image_url ? (
                              <Box
                                component="img"
                                src={`http://localhost:5000${post.image_url}`}
                                alt={post.title}
                                sx={{
                                  width: 80,
                                  height: 50,
                                  objectFit: 'cover',
                                  borderRadius: 2,
                                  border: '2px solid rgba(47, 82, 51, 0.3)',
                                  boxShadow: '0 4px 12px rgba(47, 75, 63, 0.1)',
                                  transition: 'all 0.3s ease',
                                  '&:hover': {
                                    transform: 'scale(1.1)',
                                    borderColor: '#2F5233',
                                    boxShadow: '0 6px 16px rgba(47, 75, 63, 0.2)'
                                  }
                                }}
                              />
                            ) : (
                              <ImageIcon sx={{ 
                                color: 'rgba(47, 75, 63, 0.3)',
                                fontSize: '2rem'
                              }} />
                            )}
                          </TableCell>
                          <TableCell align="center">
                            <Stack direction="row" spacing={1.5} justifyContent="center">
                              <IconButton
                                onClick={() => {
                                  setDetailPost(post);
                                  setShowDetailModal(true);
                                }}
                                sx={{
                                  width: 44,
                                  height: 44,
                                  borderRadius: '12px',
                                  bgcolor: '#2563eb',
                                  color: '#ffffff',
                                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                                  '&:hover': {
                                    bgcolor: '#1d4ed8',
                                    transform: 'translateY(-1px)'
                                  }
                                }}
                              >
                                <VisibilityIcon />
                              </IconButton>
                              <IconButton
                                onClick={() => handleDelete(post.id)}
                                sx={{
                                  width: 44,
                                  height: 44,
                                  borderRadius: '12px',
                                  bgcolor: '#ef4444',
                                  color: '#ffffff',
                                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)',
                                  '&:hover': {
                                    bgcolor: '#dc2626',
                                    transform: 'translateY(-1px)'
                                  }
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Container>
      </Box>
      {/* Dialog แสดงรายละเอียดโพสต์ */}
      <Dialog 
        open={showDetailModal} 
        onClose={() => setShowDetailModal(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { 
            borderRadius: 4,
            maxHeight: '85vh',
            overflow: 'hidden',
            border: '2px solid rgba(47, 75, 63, 0.1)',
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(20px)'
          }
        }}
      >
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #2F5233 0%, #1E351F 100%)',
            color: 'white',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            py: 3,
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: 0,
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(47, 82, 51, 0.3) 0%, transparent 70%)',
              transform: 'translate(30px, -30px)'
            }
          }}
        >
          <ForumIcon sx={{ 
            fontSize: '1.5rem',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
          }} />
          รายละเอียดโพสต์
        </DialogTitle>
        <DialogContent sx={{ 
          bgcolor: '#f0ede8', 
          p: 0, 
          overflow: 'auto'
        }}>
          {detailPost && (
            <Box sx={{ p: 3 }}>
              {/* Header Card */}
              <Card 
                elevation={0} 
                sx={{ 
                  mb: 3, 
                  borderRadius: 3,
                  border: '2px solid rgba(47, 75, 63, 0.1)',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(20px)',
                  overflow: 'hidden',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: 'rgba(249, 199, 79, 0.3)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 20px rgba(47, 75, 63, 0.1)'
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography 
                    variant="h4" 
                    fontWeight={700} 
                    mb={2}
                    sx={{ 
                      color: '#2f4b3f',
                      wordBreak: 'break-word',
                      lineHeight: 1.3
                    }}
                  >
                    {detailPost.title}
                  </Typography>
                  
                  <Stack direction="row" spacing={3} flexWrap="wrap" sx={{ mb: 2 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                        <PersonIcon sx={{ fontSize: 18 }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" color="text.secondary">ผู้โพสต์</Typography>
                        <Typography variant="body1" fontWeight={600}>{detailPost.author_name}</Typography>
                      </Box>
                    </Stack>
                    
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: 'linear-gradient(135deg, #2F5233 0%, #3D6B43 100%)',
                        border: '1px solid rgba(47, 75, 63, 0.2)'
                      }}>
                        <ScheduleIcon sx={{ fontSize: 18, color: '#ffffff' }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ color: 'rgba(47, 75, 63, 0.6)' }}>
                          วันที่โพสต์
                        </Typography>
                        <Typography variant="body1" fontWeight={600} sx={{ color: '#2f4b3f' }}>
                          {moment(detailPost.created_at).locale('th').format('DD MMM YYYY - HH:mm')}
                        </Typography>
                      </Box>
                    </Stack>
                    
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Avatar sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: 'linear-gradient(135deg, #2F5233 0%, #1E351F 100%)',
                        border: '1px solid rgba(47, 82, 51, 0.2)'
                      }}>
                        <CommentIcon sx={{ fontSize: 18, color: '#ffffff' }} />
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ color: 'rgba(47, 75, 63, 0.6)' }}>
                          ความคิดเห็น
                        </Typography>
                        <Typography variant="body1" fontWeight={600} sx={{ color: '#2f4b3f' }}>
                          {detailPost.comment_count} ความคิดเห็น
                        </Typography>
                      </Box>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>

              {/* Content Card */}
              <Card 
                elevation={0} 
                sx={{ 
                  mb: 3, 
                  borderRadius: 3,
                  border: '2px solid rgba(47, 75, 63, 0.1)',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(20px)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: 'rgba(249, 199, 79, 0.3)',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 6px 16px rgba(47, 75, 63, 0.1)'
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} mb={2} sx={{ color: '#2f4b3f' }}>
                    เนื้อหาโพสต์
                  </Typography>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 3, 
                      bgcolor: 'rgba(249, 199, 79, 0.05)', 
                      borderRadius: 2, 
                      border: '1px solid rgba(249, 199, 79, 0.2)',
                      minHeight: 80
                    }}
                  >
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        lineHeight: 1.7,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        color: '#2f4b3f'
                      }}
                    >
                      {detailPost.content}
                    </Typography>
                  </Paper>
                </CardContent>
              </Card>

              {/* Image Card */}
              {detailPost.image_url && (
                <Card 
                  elevation={0} 
                  sx={{ 
                    mb: 3, 
                    borderRadius: 3,
                    border: '2px solid rgba(47, 75, 63, 0.1)',
                    background: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(20px)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: 'rgba(249, 199, 79, 0.3)',
                      transform: 'translateY(-1px)',
                      boxShadow: '0 6px 16px rgba(47, 75, 63, 0.1)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={600} mb={2} sx={{ color: '#2f4b3f' }}>
                      รูปภาพ
                    </Typography>
                    <Box 
                      sx={{ 
                        textAlign: 'center',
                        p: 2,
                        bgcolor: 'rgba(249, 199, 79, 0.05)',
                        borderRadius: 2,
                        border: '1px solid rgba(249, 199, 79, 0.2)'
                      }}
                    >
                      <Box
                        component="img"
                        src={`http://localhost:5000${detailPost.image_url}`}
                        alt={detailPost.title}
                        sx={{
                          maxWidth: '100%',
                          maxHeight: 400,
                          objectFit: 'contain',
                          borderRadius: 2,
                          boxShadow: '0 8px 25px rgba(47, 75, 63, 0.15)',
                          border: '2px solid rgba(249, 199, 79, 0.3)',
                          transition: 'all 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.02)'
                          }
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions 
          sx={{ 
            bgcolor: '#f0ede8', 
            borderTop: '2px solid rgba(47, 75, 63, 0.1)',
            p: 3,
            justifyContent: 'space-between'
          }}
        >
          <Button 
            onClick={() => fetchComments(detailPost?.id)}
            variant="contained"
            startIcon={<CommentIcon />}
            sx={{ 
              borderRadius: 3,
              background: 'linear-gradient(135deg, #2F5233 0%, #3D6B43 100%)',
              color: '#ffffff',
              fontWeight: 600,
              px: 3,
              py: 1.5,
              border: '1px solid rgba(47, 75, 63, 0.2)',
              boxShadow: '0 4px 12px rgba(47, 82, 51, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #3D6B43 0%, #2F5233 100%)',
                transform: 'translateY(-2px)',
                boxShadow: '0 6px 16px rgba(47, 82, 51, 0.4)'
              }
            }}
          >
            ดูความคิดเห็น
          </Button>
          <Button 
            onClick={() => setShowDetailModal(false)} 
            variant="outlined" 
            sx={{ 
              borderRadius: 3,
              borderColor: '#2f4b3f',
              color: '#2f4b3f',
              fontWeight: 600,
              px: 3,
              py: 1.5,
              '&:hover': {
                borderColor: '#2f4b3f',
                bgcolor: 'rgba(47, 75, 63, 0.05)',
                transform: 'translateY(-1px)'
              }
            }}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
      {/* Dialog แสดงคอมเมนต์ของโพสต์ */}
      <Dialog 
        open={showCommentsModal} 
        onClose={() => setShowCommentsModal(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { 
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: '0 24px 56px rgba(0,0,0,0.18)'
          }
        }}
      >
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #2F5233 0%, #1E351F 100%)',
            color: 'white',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 2.25,
            px: 3
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1, minWidth: 0 }}>
            <CommentIcon />
            <Typography component="span" noWrap sx={{
              fontFamily: "Kanit, 'Noto Sans Thai', 'Prompt', 'Sarabun', sans-serif",
              fontWeight: 700,
              display: 'inline-block',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              wordBreak: 'keep-all',
              overflowWrap: 'normal',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              ความคิดเห็นทั้งหมด
            </Typography>
          </Box>
          <Chip label={`${comments.length} รายการ`} sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'white', borderColor: 'rgba(255,255,255,0.35)' }} variant="outlined" />
        </DialogTitle>
        <DialogContent sx={{ bgcolor: '#f6f7f5', p: 0, overflow: 'auto' }}>
          {commentsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <Stack alignItems="center" spacing={2}>
                <CircularProgress size={50} />
                <Typography variant="body1" color="text.secondary">
                  กำลังโหลดคอมเมนต์...
                </Typography>
              </Stack>
            </Box>
          ) : commentError ? (
            <Box sx={{ p: 3 }}>
              <Alert severity="error" sx={{ textAlign: 'center', borderRadius: 2 }}>
                {commentError}
              </Alert>
            </Box>
          ) : comments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CommentIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" mb={1}>
                ไม่มีคอมเมนต์
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ยังไม่มีใครคอมเมนต์ในโพสต์นี้
              </Typography>
            </Box>
          ) : (
            <Box sx={{ p: 3 }}>
              <Stack spacing={2.25}>
                {comments.map((comment) => (
                  <Card 
                    key={comment.id}
                    elevation={0}
                    sx={{
                      borderRadius: 3,
                      border: '1px solid #e7ebea',
                      background: '#ffffff',
                      position: 'relative',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      '&:before': {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '4px',
                        borderTopLeftRadius: 12,
                        borderBottomLeftRadius: 12,
                        background: comment.parentId ? '#94a3b8' : '#2F5233'
                      },
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 24px rgba(0,0,0,0.08)'
                      }
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Stack direction="row" spacing={2}>
                        <Avatar 
                          sx={{ 
                            width: 44, 
                            height: 44, 
                            bgcolor: comment.parentId ? '#64748b' : '#2F5233',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.12)'
                          }}
                        >
                          <PersonIcon />
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Stack direction="row" alignItems="center" spacing={1.5} mb={1}>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {comment.author_name}
                            </Typography>
                            <Chip label={comment.parentId ? 'ตอบกลับ' : 'คอมเมนต์หลัก'} size="small" sx={{
                              bgcolor: comment.parentId ? 'rgba(100,116,139,0.15)' : 'rgba(47,82,51,0.15)',
                              color: comment.parentId ? '#334155' : '#2F5233',
                              border: '1px solid rgba(0,0,0,0.06)'
                            }} />
                            <Typography variant="caption" color="text.secondary">
                              {moment(comment.created_at).locale('th').format('DD MMM YYYY - HH:mm')}
                            </Typography>
                          </Stack>
                          
                          <Paper elevation={0} sx={{ 
                            p: 2.25, 
                            bgcolor: '#f7faf8', 
                            borderRadius: 2.5,
                            border: '1px solid #e7ebea',
                            mb: 2
                          }}>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                lineHeight: 1.6,
                                wordBreak: 'break-word'
                              }}
                            >
                              {comment.content}
                            </Typography>
                          </Paper>
                          
                          <Stack direction="row" justifyContent="flex-end">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteComment(comment.id)}
                              sx={{
                                color: '#dc2626',
                                bgcolor: 'rgba(220,38,38,0.08)',
                                border: '1px solid rgba(220,38,38,0.2)',
                                '&:hover': { 
                                  bgcolor: 'rgba(220,38,38,0.12)',
                                  transform: 'translateY(-1px)'
                                },
                                transition: 'all 0.2s ease'
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions 
          sx={{ 
            bgcolor: '#f6f7f5', 
            borderTop: '1px solid #e7ebea',
            p: 3,
            justifyContent: 'flex-end'
          }}
        >
          <Button 
            onClick={() => setShowCommentsModal(false)} 
            variant="outlined" 
            sx={{ borderRadius: 2 }}
          >
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
    </AdminLayout>
  );
}

export default ManagePosts;

