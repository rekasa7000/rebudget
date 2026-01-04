'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'

interface DashboardFilterProps {
  currentView: string
  currentYear: number
  currentMonth: number
}

export function DashboardFilter({
  currentView,
  currentYear,
  currentMonth,
}: DashboardFilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => {
      params.set(key, value)
    })
    router.push(`?${params.toString()}`)
  }

  const handleViewChange = (view: string) => {
    updateParams({ view })
  }

  const handleYearChange = (year: string) => {
    updateParams({ year })
  }

  const handleMonthChange = (month: string) => {
    updateParams({ month })
  }

  const navigatePrevious = () => {
    if (currentView === 'year') {
      updateParams({ year: (currentYear - 1).toString() })
    } else if (currentView === 'month') {
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear
      updateParams({ month: prevMonth.toString(), year: prevYear.toString() })
    } else if (currentView === 'week') {
      // For week, just go to previous month for simplicity
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear
      updateParams({ month: prevMonth.toString(), year: prevYear.toString() })
    }
  }

  const navigateNext = () => {
    if (currentView === 'year') {
      updateParams({ year: (currentYear + 1).toString() })
    } else if (currentView === 'month') {
      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1
      const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear
      updateParams({ month: nextMonth.toString(), year: nextYear.toString() })
    } else if (currentView === 'week') {
      // For week, just go to next month for simplicity
      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1
      const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear
      updateParams({ month: nextMonth.toString(), year: nextYear.toString() })
    }
  }

  const goToToday = () => {
    const now = new Date()
    updateParams({
      year: now.getFullYear().toString(),
      month: (now.getMonth() + 1).toString(),
      view: currentView,
    })
  }

  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i)
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ]

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={goToToday}
        className="hidden sm:flex"
      >
        <Calendar className="h-4 w-4 mr-2" />
        Today
      </Button>

      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={navigatePrevious}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={navigateNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <Select value={currentView} onValueChange={handleViewChange}>
        <SelectTrigger className="w-[110px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="week">Week</SelectItem>
          <SelectItem value="month">Month</SelectItem>
          <SelectItem value="year">Year</SelectItem>
        </SelectContent>
      </Select>

      {currentView !== 'year' && (
        <Select value={currentMonth.toString()} onValueChange={handleMonthChange}>
          <SelectTrigger className="w-[130px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map((month) => (
              <SelectItem key={month.value} value={month.value}>
                {month.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={currentYear.toString()} onValueChange={handleYearChange}>
        <SelectTrigger className="w-[100px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectItem key={year} value={year.toString()}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
