import { Box, Collapse, Drawer, List, ListItemButton, ListItemIcon, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { drawerWidth } from '../constants/Layout';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SwapHorizOutlinedIcon from '@mui/icons-material/SwapHorizOutlined';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useState } from 'react';

const SideMenu = () => {
    const location = useLocation();
    const [reportsOpen, setReportsOpen] = useState(location.pathname.startsWith('/reports'));

    const complaintsActive = location.pathname.startsWith('/complaints');
    const reportsActive = location.pathname.startsWith('/reports');

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                [`& .MuiDrawer-paper`]: {
                    width: drawerWidth,
                    boxSizing: 'border-box',
                    backgroundColor: '#323239',
                    color: '#ffffff',
                    borderRight: '1px solid #e0e0e0',
                },
            }}
        >
            <Box
                component={'img'}
                sx={styles.appLogo}
                src='/ondc-dashboard/logo.png'
                alt="Logo"
            />

            <List sx={{ px: 1 }}>
                <ListItemButton
                    component={Link}
                    to="/complaints"
                    sx={{
                        borderRadius: 1,
                        my: 1,
                        backgroundColor: complaintsActive || location.pathname === '/' ? '#444' : 'transparent',
                        '&:hover': { backgroundColor: '#555' },
                    }}
                >
                    <ListItemIcon sx={{ color: 'white', minWidth: 36 }}>
                        <ListAltIcon />
                    </ListItemIcon>
                    <Typography sx={{ color: '#fff', fontSize: '16px', fontWeight: complaintsActive ? 600 : 400 }}>
                        Complaints
                    </Typography>
                </ListItemButton>
                <ListItemButton
                    onClick={() => setReportsOpen((open) => !open)}
                    aria-expanded={reportsOpen}
                    sx={{
                        borderRadius: 1,
                        my: 1,
                        backgroundColor: reportsActive ? '#444' : 'transparent',
                        '&:hover': { backgroundColor: '#555' },
                    }}
                >
                    <ListItemIcon sx={{ color: 'white', minWidth: 36 }}>
                        <AssessmentOutlinedIcon />
                    </ListItemIcon>
                    <Typography sx={{ color: '#fff', fontSize: '16px', fontWeight: reportsActive ? 600 : 400 }}>
                        Reports
                    </Typography>
                    {reportsOpen
                        ? <ExpandLessIcon sx={{ ml: 'auto', color: '#fff' }} />
                        : <ExpandMoreIcon sx={{ ml: 'auto', color: '#fff' }} />}
                </ListItemButton>
                <Collapse in={reportsOpen} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                        {[
                            { label: 'Settlement Report', path: '/reports/settlement', icon: <ReceiptLongOutlinedIcon fontSize="small" /> },
                            { label: 'Transaction Report', path: '/reports/transaction', icon: <SwapHorizOutlinedIcon fontSize="small" /> },
                        ].map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <ListItemButton
                                    key={item.path}
                                    component={Link}
                                    to={item.path}
                                    sx={{
                                        pl: 4,
                                        borderRadius: 1,
                                        my: 0.5,
                                        backgroundColor: isActive ? '#444' : 'transparent',
                                        '&:hover': { backgroundColor: '#555' },
                                    }}
                                >
                                    <ListItemIcon sx={{ color: 'white', minWidth: 32 }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    <Typography
                                        sx={{
                                            color: '#fff',
                                            fontSize: '14px',
                                            fontWeight: isActive ? 600 : 400,
                                        }}
                                    >
                                        {item.label}
                                    </Typography>
                                </ListItemButton>
                            );
                        })}
                    </List>
                </Collapse>
            </List>
        </Drawer>
    );
};

const styles = {
    appLogo: {
        display: "block",
        borderRadius: 2,
        width: "170px",
        cursor: "pointer",
        mt: 2,
        ml: "auto",
        mr: "auto",
        mb: 2,
    },
};

export default SideMenu;
