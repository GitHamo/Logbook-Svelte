<?php

function loadJson($filePath)
{
    return json_decode(file_get_contents($filePath), true);
}

function getMonthLabel($month)
{
    return date("F", mktime(0, 0, 0, $month, 1));
}

function getMonthDates($year, $month)
{
    $firstDay = new DateTime("$year-$month-01");
    $lastDay = clone $firstDay;
    $lastDay->modify('last day of this month');

    $start = clone $firstDay;
    $start->modify('Monday this week');
    $end = clone $lastDay;
    $end->modify('Sunday this week');

    $period = new DatePeriod($start, new DateInterval('P1D'), $end->modify('+1 day'));
    return iterator_to_array($period);
}

function groupByWeeks($days, $month)
{
    $weeks = [];

    foreach ($days as $date => $data) {
        $dt = new DateTime($date);
        $weekNum = $dt->format("W");
        $weekKey = "W$weekNum";

        if (!isset($weeks[$weekKey])) {
            $weeks[$weekKey] = [];
        }

        $weeks[$weekKey][] = [
            "dayNumber" => (int) $dt->format("j"),
            "label" => $dt->format("d/m/Y"),
            "isOwn" => (int)$dt->format("m") === $month,
            "value" => $data["value"],
            "color" => $data["color"]
        ];
    }

    return $weeks;
}

function convertData($activity)
{
    $activityMap = [];

    foreach ($activity as $item) {
        $dt = DateTime::createFromFormat("d/m/Y", $item["day"]);
        $isoDate = $dt->format("Y-m-d");
        $activityMap[$isoDate] = [
            "value" => $item["value"],
            "color" => $item["score"]
        ];
    }

    $years = [];

    foreach ($activity as $item) {
        $dt = DateTime::createFromFormat("d/m/Y", $item["day"]);
        $year = (int) $dt->format("Y");
        $years[$year] = true;
    }

    $output = [];

    foreach (array_keys($years) as $year) {
        $yearEntry = [
            "label" => (string)$year,
            "months" => []
        ];

        for ($month = 1; $month <= 12; $month++) {
            $labelMonth = getMonthLabel($month);
            $monthDays = [];

            foreach (getMonthDates($year, $month) as $dateObj) {
                $isoDate = $dateObj->format("Y-m-d");
                $monthDays[$isoDate] = $activityMap[$isoDate] ?? [
                    "value" => null,
                    "color" => "#000000"
                ];
            }

            $weeks = groupByWeeks($monthDays, $month);
            $monthEntry = [
                "label" => $labelMonth,
                "weeks" => []
            ];

            foreach ($weeks as $weekLabel => $weekDays) {
                $monthEntry["weeks"][] = [
                    "label" => $weekLabel,
                    "days" => $weekDays
                ];
            }

            $yearEntry["months"][] = $monthEntry;
        }

        $output[] = $yearEntry;
    }

    return $output;
}

// Run
$inputPath = 'output.json';
$outputPath = 'transformed_output.json';

$data = loadJson($inputPath);
$formatted = convertData($data['activity']);

file_put_contents($outputPath, json_encode($formatted, JSON_PRETTY_PRINT));
echo "Data transformed and saved to $outputPath\n";
