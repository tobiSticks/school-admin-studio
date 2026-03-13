import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { AlumniCard } from '@/components/alumni/AlumniCard';
import { AlumniForm } from '@/components/alumni/AlumniForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Search, Download, Upload } from 'lucide-react';
import { Alumni } from '@/types/alumni';
import { Skeleton } from '@/components/ui/skeleton';
import * as XLSX from 'xlsx';

export const AlumniList = () => {
  const { alumni, addAlumni, updateAlumni, deleteAlumni, isLoading, schoolId } = useAlumni();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterGender, setFilterGender] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<Alumni | undefined>();

  const years = Array.from(new Set(alumni.map((a) => a.year_of_graduation))).sort((a, b) => b - a);

  const filteredAlumni = alumni.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesYear = filterYear === 'all' || a.year_of_graduation.toString() === filterYear;
    const matchesStatus = filterStatus === 'all' || a.status === filterStatus;
    const matchesGender = filterGender === 'all' || a.gender === filterGender;
    return matchesSearch && matchesYear && matchesStatus && matchesGender;
  });

  const handleSubmit = async (data: Partial<Alumni>) => {
    if (editingAlumni) {
      await updateAlumni(editingAlumni.id, data);
    } else {
      await addAlumni({ ...data, school_id: schoolId! } as any);
    }
    setIsDialogOpen(false);
    setEditingAlumni(undefined);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this alumni?')) {
      await deleteAlumni(id);
    }
  };

  const exportToExcel = () => {
    const exportData = filteredAlumni.map(a => ({
      Name: a.name, Email: a.email, Phone: a.phone,
      'Year of Graduation': a.year_of_graduation, 'Class Set': a.class_set,
      Gender: a.gender, Status: a.status, Occupation: a.occupation || '',
      Company: a.company || '', State: a.location_state || '', City: a.location_city || '',
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Alumni');
    XLSX.writeFile(wb, 'alumni-directory.xlsx');
  };

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-10 w-full" /><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i => <Skeleton key={i} className="h-48" />)}</div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold">Alumni Records</h1>
          <p className="text-muted-foreground mt-2">Manage and track alumni information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToExcel}>
            <Download className="h-4 w-4 mr-2" />Export
          </Button>
          <Button onClick={() => { setEditingAlumni(undefined); setIsDialogOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />Add Alumni
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search alumni by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
        </div>
        <Select value={filterYear} onValueChange={setFilterYear}>
          <SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by year" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {years.map((year) => <SelectItem key={year} value={year.toString()}>{year}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterGender} onValueChange={setFilterGender}>
          <SelectTrigger className="w-full md:w-[180px]"><SelectValue placeholder="Filter by gender" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genders</SelectItem>
            <SelectItem value="male">Male</SelectItem>
            <SelectItem value="female">Female</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAlumni.map((a) => (
          <AlumniCard key={a.id} alumni={a} onEdit={(al) => { setEditingAlumni(al); setIsDialogOpen(true); }} onDelete={handleDelete} />
        ))}
      </div>

      {filteredAlumni.length === 0 && (
        <div className="text-center py-12"><p className="text-muted-foreground">No alumni found matching your filters</p></div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingAlumni ? 'Edit' : 'Add'} Alumni</DialogTitle></DialogHeader>
          <AlumniForm alumni={editingAlumni} onSubmit={handleSubmit} onCancel={() => { setIsDialogOpen(false); setEditingAlumni(undefined); }} />
        </DialogContent>
      </Dialog>
    </div>
  );
};
