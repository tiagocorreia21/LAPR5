using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Domain.IRepository;
using TodoApi.Models.Qualification;

namespace DataModel.Repository
{
	public class QualificationRepository : BaseRepository<Qualification, QualificationId>, IQualificationRepository
	{
		public QualificationRepository(AbsanteeContext context) : base(context)
		{
		}

		public new async Task<IEnumerable<Qualification>> GetAllAsync()
		{
			var list = await base.GetAllAsync();
			return list; // list is List<Qualification> -> IEnumerable<Qualification>
		}

		public async Task<Qualification?> GetByIdAsync(string id)
		{
			if (string.IsNullOrWhiteSpace(id)) return null;
			
			try
			{
				var qualificationId = new QualificationId(id);
				return await this.Objs.FirstOrDefaultAsync(q => q.Id.Equals(qualificationId));
			}
			catch
			{
				return null;
			}
		}

		public async Task<Qualification?> GetByCodeAsync(string code)
	{
		if (string.IsNullOrWhiteSpace(code)) return null;
		
		// Create a QualificationCode object to compare - EF Core will use the value converter
		var qualificationCode = new QualificationCode(code);
		return await this.Objs.FirstOrDefaultAsync(q => q.QualificationCode.Equals(qualificationCode));
	}

	public async Task<bool> ExistsByCodeAsync(string code)
	{
		if (string.IsNullOrWhiteSpace(code)) return false;
		
		// Create a QualificationCode object to compare - EF Core will use the value converter
		var qualificationCode = new QualificationCode(code);
		return await this.Objs.AnyAsync(q => q.QualificationCode.Equals(qualificationCode));
	}		public override async Task<Qualification> AddAsync(Qualification qualification)
		{
			return await base.AddAsync(qualification);
		}

		public async Task<Qualification> UpdateAsync(Qualification qualification, List<string> errorMessages)
		{
			_context.Set<Qualification>().Update(qualification);
			await _context.SaveChangesAsync();
			return qualification;
		}
	}
}
