using System.ComponentModel.DataAnnotations;

namespace JoinCampaign.Api.DTOs;

/// <summary>Payload for creating a campaign.</summary>
public sealed record CreateCampaignRequest : IValidatableObject
{
    /// <summary>The campaign name.</summary>
    public required string Name { get; init; }

    /// <summary>The campaign start time, including the client's UTC offset.</summary>
    public required DateTimeOffset StartDate { get; init; }

    /// <summary>The campaign end time, including the client's UTC offset.</summary>
    public required DateTimeOffset EndDate { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var name = Name?.Trim();
        if (string.IsNullOrEmpty(name))
        {
            yield return new ValidationResult(
                "A campaign name is required.",
                [nameof(Name)]);
        }
        else
        {
            if (name.Length > 120)
            {
                yield return new ValidationResult(
                    "The campaign name must be 120 characters or fewer.",
                    [nameof(Name)]);
            }

            if (name.Any(character =>
                    char.IsControl(character) || character is '<' or '>'))
            {
                yield return new ValidationResult(
                    "The campaign name cannot contain control characters or angle brackets.",
                    [nameof(Name)]);
            }
        }

        if (StartDate == default)
        {
            yield return new ValidationResult(
                "A start date is required.",
                [nameof(StartDate)]);
        }

        if (EndDate == default)
        {
            yield return new ValidationResult(
                "An end date is required.",
                [nameof(EndDate)]);
        }

        if (StartDate != default && EndDate != default && EndDate <= StartDate)
        {
            yield return new ValidationResult(
                "The end date must be after the start date.",
                [nameof(EndDate)]);
        }

        if (StartDate != default)
        {
            var todayAtClientOffset = DateTimeOffset.UtcNow
                .ToOffset(StartDate.Offset)
                .Date;

            if (StartDate.Date < todayAtClientOffset)
            {
                yield return new ValidationResult(
                    "The start date cannot be in the past.",
                    [nameof(StartDate)]);
            }
        }
    }
}
