import {
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material'
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import AddIcon from '@mui/icons-material/Add'
import { useState, type ReactElement } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/common/PageHeader'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { APP_ROUTES } from '@/types/routes'

export function UsersPage(): ReactElement {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const currentUser = useAuthStore((state) => state.user)
  const isSuperAdmin = currentUser?.email === 'superadmin@tiendita.com'

  const [open, setOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  })

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: authService.getAllUsers,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      authService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      alert('Usuario actualizado correctamente')
      handleClose()
    },
    onError: (error: any) => {
      alert(`Error: ${error.response?.data?.error || 'No se pudo actualizar el usuario'}`)
    }
  })

  const createMutation = useMutation({
    mutationFn: (data: any) => authService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      alert('Usuario creado correctamente')
      handleClose()
    },
    onError: (error: any) => {
      alert(`Error: ${error.response?.data?.error || 'No se pudo crear el usuario'}`)
    }
  })

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => authService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      alert('Usuario eliminado')
    },
  })

  const handleOpenCreate = () => {
    setEditingUser(null)
    setFormData({ name: '', email: '', password: '', role: 'user' })
    setOpen(true)
  }

  const handleOpenEdit = (user: any) => {
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      password: '', 
      role: user.role,
    })
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setEditingUser(null)
  }

  const handleSave = () => {
    if (editingUser) {
      const { password, ...updateData } = formData
      updateMutation.mutate({ 
        id: editingUser.id, 
        data: updateData
      })
    } else {
      if (formData.password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres')
        return
      }
      createMutation.mutate({
        full_name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      })
    }
  }

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      deleteUserMutation.mutate(id)
    }
  }

  const columns: GridColDef[] = [
    { field: 'name', headerName: t('full_name'), flex: 1 },
    { field: 'email', headerName: t('email'), flex: 1 },
    {
      field: 'role',
      headerName: 'Rol',
      width: 150,
      renderCell: (params: GridRenderCellParams) => (
        <Chip
          label={params.value === 'admin' ? 'Admin' : 'User'}
          color={params.value === 'admin' ? 'primary' : 'default'}
          variant="outlined"
          size="small"
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Acciones',
      width: 120,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const isSelf = params.row.email === currentUser?.email
        const targetIsSuperAdmin = params.row.email === 'superadmin@tiendita.com'

        if (isSuperAdmin && !targetIsSuperAdmin) {
          return (
            <Box>
              <Tooltip title="Editar Usuario">
                <IconButton color="primary" onClick={() => handleOpenEdit(params.row)}>
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              {!isSelf && (
                <Tooltip title="Eliminar Usuario">
                  <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          )
        }
        return null
      },
    },
  ]

  if (currentUser?.role !== 'admin') {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          No tienes permisos para acceder a esta sección.
        </Alert>
      </Box>
    )
  }

  return (
    <Box>
      <PageHeader
        title={t('users')}
        subtitle="Administra los perfiles y privilegios del sistema"
        breadcrumbs={[
          { label: t('dashboard'), href: APP_ROUTES.DASHBOARD },
          { label: t('users') },
        ]}
        action={
          isSuperAdmin && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
              {t('new_user')}
            </Button>
          )
        }
      />

      <DataGrid
        rows={users ?? []}
        columns={columns}
        loading={isLoading}
        autoHeight
        disableRowSelectionOnClick
        sx={{
          mt: 2,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
          bgcolor: 'background.paper',
        }}
      />

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingUser ? 'Editar Perfil de Usuario' : t('create_account')}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              label={t('full_name')}
              fullWidth
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              label={t('email')}
              fullWidth
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {!editingUser && (
              <TextField
                label={t('password')}
                type="password"
                fullWidth
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                helperText="Mínimo 6 caracteres"
              />
            )}
            <FormControl fullWidth>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, ml: 0.5, fontWeight: 600 }}>
                ROL DEL SISTEMA
              </Typography>
              <Select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose} color="inherit">Cancelar</Button>
          <Button 
            onClick={handleSave} 
            variant="contained" 
            loading={editingUser ? updateMutation.isPending : createMutation.isPending}
          >
            {editingUser ? 'Guardar Cambios' : 'Crear Usuario'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
